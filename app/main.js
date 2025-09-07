(() => {
    const itemsContainer = document.getElementById("itemsContainer");
    const addItemBtn = document.getElementById("addItemBtn");
    const lockItemsBtn = document.getElementById("lockItemsBtn");
    const unlockItemsBtn = document.getElementById("unlockItemsBtn");
    const itemsCountEl = document.getElementById("itemsCount");
    const submitBtn = document.getElementById("submitBtn");
    const spinner = document.getElementById("spinner");
    const reportCard = document.getElementById("result-card");
    const reportText = document.getElementById("reportText");
    const copyBtn = document.getElementById("copyBtn");
    const saveFormPngBtn = document.getElementById("saveFormPngBtn");
    const downloadBtn = document.getElementById("downloadBtn");
    const downloadFormatEl = document.getElementById("downloadFormat");
    const formSections = document.getElementById("form-sections");
  
    const targetNameEl = document.getElementById("targetName");
    const workSummaryEl = document.getElementById("workSummary");
    const anonymizeEl = document.getElementById("anonymize");
    const pdfHeaderEl = document.getElementById("pdfHeader");
  
    const placeholderPool = ["期日管理", "コミュニケーション", "方針理解", "スキル", "興味関心"];
    const accentColors = [
      "#2563eb", // blue
      "#22c55e", // green
      "#f59e0b", // amber
      "#a855f7", // purple
      "#ef4444", // red
      "#14b8a6", // teal
      "#9333ea", // violet
      "#3b82f6", // sky
      "#eab308"  // yellow
    ];
    let accentIndex = 0;
    let itemsLocked = false; // 要素確定前はfalse
  
    function randomPlaceholder() {
      const i = Math.floor(Math.random() * placeholderPool.length);
      return placeholderPool[i];
    }
  
    function maskName(name) {
      if (!name) return "";
      const first = name.trim().charAt(0) || "";
      return first ? `${first}***` : "***";
    }

    function getFileBaseName() {
      const nameRaw = anonymizeEl.checked ? maskName(targetNameEl.value) : (targetNameEl.value || "無題");
      const safeName = String(nameRaw).replace(/[\\/:*?"<>|\s]+/g, "_");
      const dt = new Date();
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, "0");
      const d = String(dt.getDate()).padStart(2, "0");
      const hh = String(dt.getHours()).padStart(2, "0");
      const mm = String(dt.getMinutes()).padStart(2, "0");
      return `DPR_${safeName}_${y}${m}${d}_${hh}${mm}`;
    }
  
    function createItemCard(index) {
      const idBase = `item-${Date.now()}-${index}`;
      const wrapper = document.createElement("div");
      wrapper.className = "item-card";
      const color = accentColors[accentIndex % accentColors.length];
      accentIndex += 1;
      wrapper.style.setProperty("--accent", color);
  
      wrapper.innerHTML = `
        <div class="item-head">
          <input type="text" class="item-label" placeholder="例：${randomPlaceholder()}" />
          <button type="button" class="remove-btn" aria-label="この要素を削除">🗑</button>
        </div>

        <div class="group">
          <div class="group-title">現状評価</div>
          <div class="radio-row ${itemsLocked ? "" : "disabled"}">
            <label><input ${itemsLocked ? "" : "disabled"} type="radio" name="${idBase}-two" value="十分" />十分</label>
            <label><input ${itemsLocked ? "" : "disabled"} type="radio" name="${idBase}-two" value="不十分" />不十分</label>
          </div>
        </div>

        <div class="group">
          <div class="group-title">傾向評価</div>
          <div class="radio-row ${itemsLocked ? "" : "disabled"}">
            <label><input ${itemsLocked ? "" : "disabled"} type="radio" name="${idBase}-three" value="改善↑" />改善↑</label>
            <label><input ${itemsLocked ? "" : "disabled"} type="radio" name="${idBase}-three" value="維持→" />維持→</label>
            <label><input ${itemsLocked ? "" : "disabled"} type="radio" name="${idBase}-three" value="悪化↓" />悪化↓</label>
          </div>
        </div>
      `;
  
      // 削除
      wrapper.querySelector(".remove-btn").addEventListener("click", () => {
        if (itemsContainer.children.length <= 1) return; // 最低1件は維持
        wrapper.remove();
        updateItemsCounter();
      });

      // 名称変更時は評価（現状/傾向）を初期化
      const labelEl = wrapper.querySelector(".item-label");
      labelEl.addEventListener("input", () => {
        const radios = wrapper.querySelectorAll('.radio-row input[type="radio"]');
        radios.forEach(r => { r.checked = false; });
      });

      return wrapper;
    }

    function setEvaluationEnabled(enabled) {
      const rows = itemsContainer.querySelectorAll('.radio-row');
      rows.forEach(row => {
        row.classList.toggle('disabled', !enabled);
        const inputs = row.querySelectorAll('input[type="radio"]');
        inputs.forEach(r => r.disabled = !enabled);
      });
    }

    function updateItemsCounter() {
      const count = itemsContainer.children.length;
      if (itemsCountEl) itemsCountEl.textContent = `(${count}/9)`;
      // 追加ボタン制御
      if (itemsLocked || count >= 9) {
        addItemBtn.disabled = true;
        addItemBtn.textContent = itemsLocked ? "要素確定済み" : "最大9要素";
      } else {
        addItemBtn.disabled = false;
        addItemBtn.textContent = "＋ 要素を追加";
      }
    }
  
    function collectPayload() {
      const items = [];
      const itemCards = Array.from(itemsContainer.children);
      let valid = true;
  
      // 全体の未入力ハイライトをリセット
      [targetNameEl, workSummaryEl].forEach(el => el.classList.remove("invalid"));
      itemCards.forEach(card => card.classList.remove("invalid"));
  
      // 必須チェック
      if (!workSummaryEl.value.trim()) {
        workSummaryEl.classList.add("invalid");
        valid = false;
      }
  
      if (itemCards.length === 0) valid = false;
  
      itemCards.forEach(card => {
        const labelEl = card.querySelector(".item-label");
        const label = labelEl.value.trim();
        const twoName = card.querySelector('.radio-row input[type="radio"]').name;
        const threeName = card.querySelectorAll('.radio-row')[1].querySelector('input[type="radio"]').name;
  
        const two = (card.querySelector(`input[name="${twoName}"]:checked`) || {}).value;
        const three = (card.querySelector(`input[name="${threeName}"]:checked`) || {}).value;
  
        if (!label || !two || !three) {
          card.classList.add("invalid");
          valid = false;
        }
  
        items.push({ label: label || "", two: two || "", three: three || "" });
      });
  
      if (!valid) return { valid: false };
  
      const anonymize = !!anonymizeEl.checked;
      const pdfHeader = pdfHeaderEl.checked ? "show" : "hide";
      const targetName = anonymize ? maskName(targetNameEl.value) : (targetNameEl.value || "");
  
      const payload = {
        targetName,
        workSummary: workSummaryEl.value.trim(),
        items,
        options: { anonymize, pdfHeader }
      };
      return { valid: true, payload };
    }
  
    async function generateReport() {
      const { valid, payload } = collectPayload();
      if (!valid) {
        alert("未入力または未選択の項目があります。赤枠を確認してください。");
        return;
      }
  
      submitBtn.disabled = true;
      spinner.classList.remove("hidden");
  
      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-store"
          },
          body: JSON.stringify(payload)
        });
  
        if (!res.ok) {
          throw new Error(`APIエラー: ${res.status}`);
        }
        const data = await res.json();
        const text = (data && data.report) ? String(data.report) : "(レポート本文なし)";
  
        reportText.textContent = text;
        reportCard.classList.remove("hidden");
        // スクロール
        reportCard.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (err) {
        console.error(err);
        alert("レポート生成に失敗しました。時間をおいて再試行してください。");
      } finally {
        spinner.classList.add("hidden");
        submitBtn.disabled = false;
      }
    }
  
    async function saveFormAsPng() {
      const node = formSections;
      // スクロール位置の影響を避ける
      const canvas = await html2canvas(node, { scale: 2, useCORS: true });
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `${getFileBaseName()}_input.png`;
      link.click();
    }
  
    function saveReportAsPdf() {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
      const margin = 40;
      const lineHeight = 18;
      const pageWidth = doc.internal.pageSize.getWidth();
      const contentWidth = pageWidth - margin * 2;

      let cursorY = margin;

      // 日本語フォント読み込み＆設定
      // フォントが見つからない場合は警告のみ表示して標準フォントで続行（文字化けの可能性あり）
      const usePdfFonts = async () => {
        try {
          await ensurePdfFontsLoaded(doc);
          doc.setFont('NotoSansJP', 'normal');
          return true;
        } catch (e) {
          console.warn('Japanese font load failed. Falling back to default font.', e);
          return false;
        }
      };

      const proceed = () => {
        // ヘッダ
        if (pdfHeaderEl.checked) {
          const name = (anonymizeEl.checked ? maskName(targetNameEl.value) : targetNameEl.value) || "（無題）";
          const dateStr = new Date().toLocaleString("ja-JP");
          doc.setFontSize(12);
          doc.text(`DPR レポート / 対象: ${name} / 日時: ${dateStr}`, margin, cursorY, { maxWidth: contentWidth });
          cursorY += 20;
        }

        // タイトル（太字）
        try { doc.setFont('NotoSansJP', 'bold'); } catch {}
        doc.setFontSize(16);
        doc.text("AIレポート", margin, cursorY);
        cursorY += 24;
        try { doc.setFont('NotoSansJP', 'normal'); } catch {}

        // 本文（自動改行）
        doc.setFontSize(12);
        const text = (reportText.textContent || "").replace(/\r\n?/g, "\n");
        const paragraphs = text.split("\n\n");
        paragraphs.forEach((para, idx) => {
          const lines = doc.splitTextToSize(para, contentWidth);
          lines.forEach(line => {
            if (cursorY > doc.internal.pageSize.getHeight() - margin) {
              doc.addPage();
              cursorY = margin;
            }
            doc.text(line, margin, cursorY);
            cursorY += lineHeight;
          });
          if (idx < paragraphs.length - 1) cursorY += lineHeight / 2; // 段落間少し空ける
        });

        doc.save(`${getFileBaseName()}.pdf`);
      };

      // 実行
      usePdfFonts().then((loaded) => {
        if (!loaded) {
          alert('PDF用の日本語フォントを読み込めませんでした。app/fonts に NotoSansJP の Regular/Bold を配置してください。');
        }
        proceed();
      });
    }

    // 日本語フォントを jsPDF に登録する（初回のみ）
    let __pdfFontsReady = false;
    async function ensurePdfFontsLoaded(doc) {
      if (__pdfFontsReady) return;

      // 試す候補（順に優先）
      const regularCandidates = [
        './fonts/NotoSansJP-Regular.ttf',
        '/app/fonts/NotoSansJP-Regular.ttf',
        '/fonts/NotoSansJP-Regular.ttf',
        // Variable フォントも許可（Regular が無い場合の代替）
        './fonts/NotoSansJP-VariableFont_wght.ttf',
        '/app/fonts/NotoSansJP-VariableFont_wght.ttf',
        '/fonts/NotoSansJP-VariableFont_wght.ttf'
      ];
      const boldCandidates = [
        './fonts/NotoSansJP-Bold.ttf',
        '/app/fonts/NotoSansJP-Bold.ttf',
        '/fonts/NotoSansJP-Bold.ttf',
        // Variable を太字に使い回し（なければ Regular を流用）
        './fonts/NotoSansJP-VariableFont_wght.ttf',
        '/app/fonts/NotoSansJP-VariableFont_wght.ttf',
        '/fonts/NotoSansJP-VariableFont_wght.ttf'
      ];

      async function fetchAsBase64(url) {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) throw new Error(`Font load failed: ${url} (${res.status})`);
        const buf = await res.arrayBuffer();
        // ArrayBuffer -> base64（大きいのでチャンク処理）
        const bytes = new Uint8Array(buf);
        const chunk = 0x8000;
        let binary = '';
        for (let i = 0; i < bytes.length; i += chunk) {
          const sub = bytes.subarray(i, i + chunk);
          binary += String.fromCharCode.apply(null, sub);
        }
        return btoa(binary);
      }

      async function tryCandidates(cands) {
        for (const u of cands) {
          try {
            const b64 = await fetchAsBase64(u);
            return { b64, url: u };
          } catch (_) { /* try next */ }
        }
        return null;
      }

      const regular = await tryCandidates(regularCandidates);
      const bold = await tryCandidates(boldCandidates);

      if (!regular && !bold) {
        throw new Error('No Japanese font found at app/fonts (Regular/Bold/Variable).');
      }

      // Regular を登録
      if (regular) {
        doc.addFileToVFS('NotoSansJP-Regular.ttf', regular.b64);
        doc.addFont('NotoSansJP-Regular.ttf', 'NotoSansJP', 'normal');
      } else if (bold) {
        // Regular が無い場合、Bold を normal としても登録（見た目は太いが文字化け回避を優先）
        doc.addFileToVFS('NotoSansJP-Regular.ttf', bold.b64);
        doc.addFont('NotoSansJP-Regular.ttf', 'NotoSansJP', 'normal');
      }

      // Bold を登録（なければ Regular のデータを流用）
      if (bold) {
        doc.addFileToVFS('NotoSansJP-Bold.ttf', bold.b64);
        doc.addFont('NotoSansJP-Bold.ttf', 'NotoSansJP', 'bold');
      } else if (regular) {
        doc.addFileToVFS('NotoSansJP-Bold.ttf', regular.b64);
        doc.addFont('NotoSansJP-Bold.ttf', 'NotoSansJP', 'bold');
      }

      __pdfFontsReady = true;
    }

    function saveReportAsText(ext) {
      const text = reportText.textContent || "";
      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${getFileBaseName()}.${ext}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function downloadReport() {
      const fmt = (downloadFormatEl && downloadFormatEl.value) || "pdf";
      if (fmt === "pdf") return saveReportAsPdf();
      if (fmt === "txt") return saveReportAsText("txt");
      if (fmt === "md") return saveReportAsText("md");
    }
  
    function addItem() {
      if (itemsLocked) return; // 確定後は追加不可
      if (itemsContainer.children.length >= 9) {
        updateItemsCounter();
        return;
      }
      itemsContainer.appendChild(createItemCard(itemsContainer.children.length));
      updateItemsCounter();
    }

    function lockItems() {
      if (itemsLocked) return;
      const itemCards = Array.from(itemsContainer.children);
      if (itemCards.length === 0) {
        alert('要素を1つ以上追加してください');
        return;
      }
      // すべてのラベルが入力されているか検証
      let ok = true;
      itemCards.forEach(card => {
        const labelEl = card.querySelector('.item-label');
        if (!labelEl.value.trim()) {
          labelEl.classList.add('invalid');
          ok = false;
        }
      });
      if (!ok) {
        alert('空の要素名があります。全て入力してください。');
        return;
      }

      itemsLocked = true;
      // 入力のロック、削除ボタンを隠す
      itemCards.forEach(card => {
        const labelEl = card.querySelector('.item-label');
        const delBtn = card.querySelector('.remove-btn');
        if (labelEl) labelEl.disabled = true;
        if (delBtn) delBtn.style.display = 'none';
      });
      if (addItemBtn) addItemBtn.disabled = true;
      if (lockItemsBtn) lockItemsBtn.disabled = true;
      if (unlockItemsBtn) unlockItemsBtn.disabled = false;
      setEvaluationEnabled(true);

      // 要素ブロックの先頭へスムーズスクロール（端末分岐なし）
      try {
        // モバイルでキーボードが出ている場合に備えて一旦blur
        if (document.activeElement && typeof document.activeElement.blur === 'function') {
          document.activeElement.blur();
        }
        const el = document.getElementById('elements-card');
        if (el && typeof el.scrollIntoView === 'function') {
          requestAnimationFrame(() => {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        }
      } catch {}
    }

    function unlockItems() {
      if (!itemsLocked) return;
      itemsLocked = false;
      const itemCards = Array.from(itemsContainer.children);
      // 入力のアンロック、削除ボタンを表示
      itemCards.forEach(card => {
        const labelEl = card.querySelector('.item-label');
        const delBtn = card.querySelector('.remove-btn');
        if (labelEl) labelEl.disabled = false;
        if (delBtn) delBtn.style.display = '';
      });
      if (addItemBtn) addItemBtn.disabled = false;
      if (lockItemsBtn) lockItemsBtn.disabled = false;
      if (unlockItemsBtn) unlockItemsBtn.disabled = true;
      // 評価UIは編集フェーズでは触れない（選択状態は維持）
      setEvaluationEnabled(false);
      updateItemsCounter();
    }

    // 初期化：要素カード1枚
    addItem();
    updateItemsCounter();
    setEvaluationEnabled(false); // 確定までは評価不可
    // イベント
    addItemBtn.addEventListener("click", addItem);
    if (lockItemsBtn) lockItemsBtn.addEventListener('click', lockItems);
    if (unlockItemsBtn) unlockItemsBtn.addEventListener('click', unlockItems);
    submitBtn.addEventListener("click", generateReport);
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(reportText.textContent || "");
        alert("コピーしました");
      } catch {
        alert("コピーに失敗しました（権限を確認してください）");
      }
    });
    saveFormPngBtn.addEventListener("click", saveFormAsPng);
    if (downloadBtn) downloadBtn.addEventListener("click", downloadReport);
  })();
  
