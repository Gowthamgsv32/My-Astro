// இறந்தால் வீடு அடைப்பு நட்சத்திரங்கள் (the user's picture): months the house is kept closed
// when a death falls on these stars. Nakshatra index 0 = அசுவினி. Other stars: no closure in this table.
export const VEEDU_ADAIPPU = {
  22: 6, 23: 6, 24: 6, 25: 6, 26: 6, // அவிட்டம், சதயம், பூரட்டாதி, உத்திரட்டாதி, ரேவதி
  3: 4, // ரோகிணி
  2: 3, 11: 3, // கார்த்திகை, உத்திரம்
  4: 2, 13: 2, 6: 2, 15: 2, 20: 2, // மிருகசீரிடம், சித்திரை, புனர்பூசம், விசாகம், உத்திராடம்
}
export const ADAIPPU_GROUPS = [6, 4, 3, 2].map((m) => [m, Object.keys(VEEDU_ADAIPPU).map(Number).filter((n) => VEEDU_ADAIPPU[n] === m)])
export const adaippuMonths = (nak) => VEEDU_ADAIPPU[nak] || 0
