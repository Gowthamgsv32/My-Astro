// Jump between result sections: any component calls goSection('sec-karma', 'mk-temple');
// App opens the section (popup or scroll view) and then brings the anchor into view.
export const goSection = (sec, anchor) => window.dispatchEvent(new CustomEvent('astro:go', { detail: { sec, anchor } }))
