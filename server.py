"""Swiss Ephemeris Lahiri backend. Run with: py -m pip install pyswisseph; py server.py"""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from datetime import datetime, timedelta, timezone
from urllib.parse import urlsplit
import json, re
import swisseph as swe

BODIES={'Sun':swe.SUN,'Moon':swe.MOON,'Mars':swe.MARS,'Mercury':swe.MERCURY,'Jupiter':swe.JUPITER,'Venus':swe.VENUS,'Saturn':swe.SATURN,'Rahu':swe.MEAN_NODE}
NAK=['அசுவினி','பரணி','கார்த்திகை','ரோகிணி','மிருகசீரிடம்','திருவாதிரை','புனர்பூசம்','பூசம்','ஆயில்யம்','மகம்','பூரம்','உத்திரம்','அஸ்தம்','சித்திரை','சுவாதி','விசாகம்','அனுஷம்','கேட்டை','மூலம்','பூராடம்','உத்திராடம்','திருவோணம்','அவிட்டம்','சதயம்','பூரட்டாதி','உத்திரட்டாதி','ரேவதி']
def navamsa(x):
    sign=int(x//30);part=int((x%30)//(30/9));start=(sign//4*0) # use modality: movable same, fixed ninth, dual fifth
    start=sign if sign%3==0 else (sign+8)%12 if sign%3==1 else (sign+4)%12
    return (start+part)%12

def build(d):
    day=d['date'];time=d['time'];off=d.get('offset','+05:30')
    if not re.fullmatch(r'[+-]\d{2}:\d{2}',off):raise ValueError('UTC Offset must be +05:30 format')
    hours=int(off[1:3]);minutes=int(off[4:6]);
    if hours>14 or minutes>59 or (hours==14 and minutes):raise ValueError('Invalid UTC offset')
    delta=timedelta(minutes=(1 if off[0]=='+' else -1)*(hours*60+minutes))
    local=datetime.fromisoformat(day+'T'+time);utc=(local-delta).replace(tzinfo=timezone.utc)
    lat=float(d['lat']);lon=float(d['lon']);
    if not (-90<=lat<=90 and -180<=lon<=180):raise ValueError('Invalid coordinates')
    jd=swe.julday(utc.year,utc.month,utc.day,utc.hour+utc.minute/60+utc.second/3600,swe.GREG_CAL)
    swe.set_sid_mode(swe.SIDM_LAHIRI)
    flags=swe.FLG_SWIEPH|swe.FLG_SIDEREAL|swe.FLG_SPEED
    # Swiss Ephemeris falls back to Moshier if no .se1 files are installed.
    positions={};used_flags=[]
    for name,body in BODIES.items():
        values,ret=swe.calc_ut(jd,body,flags);used_flags.append(ret)
        x=values[0]%360
        positions[name]=position(x,values[3])
    positions['Ketu']=position((positions['Rahu']['longitude']+180)%360,positions['Rahu']['speed'])
    cusps,ascmc=swe.houses_ex(jd,lat,lon,b'P',swe.FLG_SIDEREAL)
    asc=ascmc[0]%360;asc_sign=int(asc//30)
    for p in positions.values():p['house']=(p['sign']-asc_sign)%12+1
    aya=swe.get_ayanamsa_ut(jd)
    return {'asc':asc,'ascSign':asc_sign,'ascDetails':position(asc,0),'ayanamsa':aya,'utc':utc.isoformat(),'positions':positions,'method':'automatic','engine':'Swiss Ephemeris (Lahiri)','ephemerisSource':'Swiss files' if all(x&swe.FLG_SWIEPH for x in used_flags) else 'Moshier fallback (Swiss Ephemeris API)','houseSystem':'Whole sign houses for rule matching; Placidus ascendant','nodeType':'Mean Rahu / Ketu'}
def position(x,speed):
    n=int((x/(360/27))%27);p=int((x%(360/27))/(360/108))+1
    return {'longitude':x,'sign':int(x//30),'degreeInSign':x%30,'nakshatra':NAK[n],'pada':min(4,p),'navamsaSign':navamsa(x),'speed':speed}
class Handler(BaseHTTPRequestHandler):
    def send_cors_headers(self):
        origin = self.headers.get('Origin', '')
        # Local dev servers, plus the hosted GitHub Pages site (so it can use this local backend).
        allowed = re.fullmatch(r'http://(?:localhost|127\.0\.0\.1):\d+', origin) or origin == 'https://gowthamgsv32.github.io'
        allowed_origin = origin if allowed else 'http://localhost:5173'
        self.send_header('Access-Control-Allow-Origin', allowed_origin)
        self.send_header('Vary', 'Origin')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        # Chrome Private Network Access: lets an https page call this localhost server.
        self.send_header('Access-Control-Allow-Private-Network', 'true')

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_cors_headers()
        self.end_headers()

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == '/favicon.ico':
            self.send_response(204)
            self.end_headers()
            return
        if path in ('/', '/health'):
            raw = json.dumps({
                'status': 'ok',
                'service': 'Swiss Ephemeris Lahiri backend',
                'calculate_endpoint': 'POST /calculate'
            }).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_cors_headers()
            self.send_header('Content-Length', str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)
            return
        self.send_error(404, 'Not Found')

    def do_POST(self):
        if urlsplit(self.path).path!='/calculate':self.send_error(404);return
        try:
            n=int(self.headers.get('Content-Length','0'))
            if n>10000:raise ValueError('Request too large')
            result=build(json.loads(self.rfile.read(n)))
            status=200
        except Exception as e:result={'error':str(e)};status=400
        raw=json.dumps(result,ensure_ascii=False).encode('utf-8');self.send_response(status);self.send_header('Content-Type','application/json; charset=utf-8');self.send_cors_headers();self.send_header('Content-Length',str(len(raw)));self.end_headers();self.wfile.write(raw)
if __name__=='__main__':
    print('Swiss Ephemeris Lahiri backend: http://localhost:8765',flush=True)
    ThreadingHTTPServer(('127.0.0.1',8765),Handler).serve_forever()
