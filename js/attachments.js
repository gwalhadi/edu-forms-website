// Temporary per-tab attachments: actual bytes never enter Firestore/localStorage.
// Photos are also kept as small JPEG data URLs so they can be drawn inside the report itself.
const filesByField = new Map();
const photosByField = new Map(); // id -> Promise<{ imgs: string[], others: string[] }>
export function setAttachments(id, files, prepared) { filesByField.set(id, [...files]); if (prepared) photosByField.set(id, prepared); else photosByField.delete(id); }
export function getAttachments(id) { return filesByField.get(id) || []; }
export function clearAttachments() { filesByField.clear(); photosByField.clear(); }
export function allAttachments(schema) { return (schema.sections || []).flatMap(s => (s.fields || []).filter(f => f.type === 'file').map(f => ({ field: f, files: getAttachments(f.id) }))); }

export const isImageFile = (file) => /^image\//i.test(file.type || '') || /\.(png|jpe?g|webp|gif|bmp|heic|heif)$/i.test(file.name || '');
export const isPdfFile = (file) => (file.type || '').toLowerCase() === 'application/pdf' || /\.pdf$/i.test(file.name || '');

/** Extra data for the report: `<id>__imgs` (photos) and `<id>__others` (names of files listed as text). */
export async function evidenceData(schema) {
  const out = {};
  for (const { field, files } of allAttachments(schema)) {
    if (!files.length) continue;
    const p = photosByField.get(field.id);
    const r = p ? await p : { imgs: [], others: files.map(f => f.name) };
    out[field.id + '__imgs'] = r.imgs;
    out[field.id + '__others'] = r.others;
  }
  return out;
}
