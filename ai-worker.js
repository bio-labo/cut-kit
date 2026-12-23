/* CUT KIT の AI 切り抜き係（裏方）。画面とは別に動くので、画面の守り（CSP）はゆるめなくてよい。
   画面から {id, blob, model} を受けとり、背景を消した PNG を返すだけ。ほかのことはしない。 */
import { removeBackground } from 'https://esm.sh/@imgly/background-removal@1.5.5';

self.onmessage = async (e) => {
  const d = e.data || {};
  const id = d.id;
  if (!(d.blob instanceof Blob)) { self.postMessage({ id, type: 'error', message: 'bad input' }); return; }
  const model = d.model === 'isnet_fp16' ? 'isnet_fp16' : 'isnet_quint8';
  try {
    const out = await removeBackground(d.blob, {
      model,
      device: 'cpu',
      output: { format: 'image/png' },
      progress: (key, current, total) => { self.postMessage({ id, type: 'progress', key: String(key || ''), current: Number(current) || 0, total: Number(total) || 0 }); }
    });
    self.postMessage({ id, type: 'done', blob: out });
  } catch (err) {
    self.postMessage({ id, type: 'error', message: String((err && err.message) || err).slice(0, 300) });
  }
};
