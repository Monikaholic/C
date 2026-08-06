/* 临时脚本：OCR 识别用户截图 */
const { createWorker } = require('tesseract.js');

(async () => {
  const worker = await createWorker('chi_sim+eng');
  const { data } = await worker.recognize('C:/Users/uniqu/AppData/Local/Temp/codex-clipboard-1d38d593-d947-4650-9aba-b1cf65d8825d.png');
  console.log(data.text);
  await worker.terminate();
})().catch((e) => { console.error('OCR FAIL:', e.message); process.exit(1); });
