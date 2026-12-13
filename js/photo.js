/* photo.js — profile photos: the public address of a stored photo, and a square resize before upload.
   Loads before profile.js and community.js. */
(function () {
  const BUCKET = 'avatars';
  const SIZE = 256;

  // The public address of a stored photo, or null if there is no photo or no project URL yet.
  function photoUrl(path) {
    const base = (window.NOCTURNE_CONFIG && window.NOCTURNE_CONFIG.SUPABASE_URL) || '';
    if (!path || !base) return null;
    return base + '/storage/v1/object/public/' + BUCKET + '/' + path;
  }

  // Centre-crop to a square and re-encode as JPEG, so uploads stay small and uniform.
  async function squareJpeg(file, size) {
    const bmp = await createImageBitmap(file);
    const s = Math.min(bmp.width, bmp.height);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size || SIZE;
    canvas.getContext('2d').drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, canvas.width, canvas.height);
    if (bmp.close) bmp.close();
    return new Promise((resolve, reject) => canvas.toBlob(
      b => (b ? resolve(b) : reject(new Error('Could not prepare the image.'))), 'image/jpeg', 0.85));
  }

  // A message people can act on, instead of a raw database error.
  function friendly(err) {
    const m = String((err && (err.message || err.error_description)) || err || '');
    if (/bucket|row-level|policy|permission|not found/i.test(m)) return 'Photos are not set up yet. Run supabase/avatars.sql in Supabase.';
    if (/too large|maximum allowed size|payload/i.test(m)) return 'That image is too large. Choose a smaller one.';
    return 'Upload failed. Check your connection and try again.';
  }

  window.nxPhoto = { BUCKET, photoUrl, squareJpeg, friendly };
})();
