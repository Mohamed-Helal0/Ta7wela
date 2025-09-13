// helpers
function el(id){ return document.getElementById(id); }

// Generate a unique TX id: TX-XXXXXX-YYYYMMDD
function generateTxId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let randomPart = '';
  for (let i = 0; i < 6; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const today = new Date();
  const datePart = today.getFullYear().toString()
    + String(today.getMonth() + 1).padStart(2, '0')
    + String(today.getDate()).padStart(2, '0');
  return `TX-${randomPart}-${datePart}`;
}

// Ensure uniqueness within session (just a safeguard)
function storeTxIdInSession(tx) {
  const arr = JSON.parse(sessionStorage.getItem('generatedTxIds') || '[]');
  arr.push(tx);
  sessionStorage.setItem('generatedTxIds', JSON.stringify(arr));
}
function txExistsInSession(tx) {
  const arr = JSON.parse(sessionStorage.getItem('generatedTxIds') || '[]');
  return arr.includes(tx);
}

document.addEventListener('DOMContentLoaded', ()=>{
  const agree = el('agree');
  const formArea = el('formArea');
  const instapayOption = el('instapayOption');
  const instapayInput = el('instapayInput');
  const instapayLabel = el('instapayLabel');
  const toConfirm = el('toConfirm');
  const transferForm = el('transferForm');

  // show form after agree
  if(agree){
    agree.addEventListener('change', ()=>{
      if(agree.checked) formArea.classList.remove('hidden');
      else formArea.classList.add('hidden');
    });
  }

  // instapay option handling
  if(instapayOption){
    instapayOption.addEventListener('change', ()=>{
      if(instapayOption.value===''){ instapayInput.classList.add('hidden'); return; }
      instapayInput.classList.remove('hidden');
      if(instapayOption.value==='account'){ instapayLabel.textContent='رقم الحساب البنكي'; instapayInput.querySelector('input').placeholder='أدخل رقم الحساب'; }
      if(instapayOption.value==='phone'){ instapayLabel.textContent='الرقم المربوط'; instapayInput.querySelector('input').placeholder='أدخل الرقم المربوط'; }
      if(instapayOption.value==='alias'){ instapayLabel.textContent='معرّف إنستا باي'; instapayInput.querySelector('input').placeholder='أدخل المعرّف'; }
    });
  }

  // move to confirm page with query params (frontend-only)
  if(toConfirm){
    toConfirm.addEventListener('click', ()=>{
      const form = transferForm;
      if(!agree.checked){ alert('لا بد من الموافقة على سياسة الخصوصية'); return; }
      const vodafone = form.vodafone.value.trim();
      const amount = form.amount.value.trim();
      const instapayOptionVal = form.instapayOption.value;
      const instapayValue = form.instapayValue ? form.instapayValue.value.trim() : '';
      if(!vodafone || !amount || !instapayOptionVal || !instapayValue){ alert('من فضلك أكمل كل الحقول'); return; }
      const params = new URLSearchParams({ vodafone, amount, instapayOption: instapayOptionVal, instapayValue });
      window.location.href = 'confirm.html?' + params.toString();
    });
  }

  // confirm page logic
  if(window.location.pathname.endsWith('confirm.html')){
    const params = new URLSearchParams(window.location.search);
    const vodafone = params.get('vodafone') || '';
    const amount = params.get('amount') || '';
    const instapayOptionVal = params.get('instapayOption') || '';
    const instapayValue = params.get('instapayValue') || '';
    const msg = el('confirmMessage');
    if(msg) msg.innerHTML = `برجاء تحويل المبلغ <strong>${amount} جنيه</strong> إلى الرقم <strong>01124776993</strong>`;

    // fill hidden inputs so if you later send to backend they'll be present
    if(el('c_vodafone')) el('c_vodafone').value = vodafone;
    if(el('c_amount')) el('c_amount').value = amount;
    if(el('c_instapayOption')) el('c_instapayOption').value = instapayOptionVal;
    if(el('c_instapayValue')) el('c_instapayValue').value = instapayValue;

    const confirmForm = el('confirmForm');
    const referenceBox = el('referenceBox');
    const refNumSpan = el('refNum');

    confirmForm.addEventListener('submit', (e)=>{
      e.preventDefault();

      // Basic validation (file required)
      const fileInput = confirmForm.querySelector("input[type='file']");
      if(!fileInput || fileInput.files.length === 0){
        alert('من فضلك ارفع صورة إثبات التحويل أولاً');
        return;
      }

      // generate unique tx id (try a few times if collision in session)
      let txId;
      let attempts = 0;
      do {
        txId = generateTxId();
        attempts++;
      } while(txExistsInSession(txId) && attempts < 10);

      // store in session so we avoid duplicates in the same session
      storeTxIdInSession(txId);

      // show reference box with tx id
      if(refNumSpan) refNumSpan.textContent = txId;
      if(referenceBox) referenceBox.classList.remove('hidden');

      // hide the form to avoid resubmission
      confirmForm.classList.add('hidden');

      // optionally store last tx in localStorage (for later display)
      const last = {
        txId,
        vodafone: el('c_vodafone') ? el('c_vodafone').value : '',
        amount: el('c_amount') ? el('c_amount').value : '',
        instapayOption: el('c_instapayOption') ? el('c_instapayOption').value : '',
        instapayValue: el('c_instapayValue') ? el('c_instapayValue').value : '',
        createdAt: new Date().toISOString()
      };
      localStorage.setItem('lastTahweelaTx', JSON.stringify(last));
    });
  }

});