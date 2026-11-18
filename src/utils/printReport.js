/**
 * Sends an HTML report to the phone's print dialog (print, or "Save as PDF"), through the
 * `react-native-print` library. The library is native, so it is loaded only when printing is asked for;
 * a build made before it was installed gets a clear message instead of crashing.
 */
export async function printReport(html, jobName = 'Report') {
  let lib = null;
  try {
     
    const loaded = require('react-native-print');
    lib = loaded && (loaded.default || loaded);
  } catch (e) {
    lib = null;
  }
  if (!lib || typeof lib.print !== 'function') {
    throw new Error('Printing needs the app to be rebuilt once (new library).');
  }
  await lib.print({ html, jobName });
}
