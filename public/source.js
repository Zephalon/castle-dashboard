// Where the values come from. The Android app brings its own version of this file, see schloss-app/web/source.js.
export const load = async path => (await fetch(`/api/${path}`)).json();
