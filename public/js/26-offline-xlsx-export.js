/* Exportador OOXML .xlsx 100% Offline — FluScoutOfflineXlsx (R6 / E4A)
 * ZERO CDN, ZERO SheetJS, ZERO dependências externas.
 * Compatível com navegador (Blob/download + file://) e Node vm.
 * Empacotamento ZIP STORE (método 0) com CRC-32 IEEE 802.3 exato.
 */
const FluScoutOfflineXlsx = (() => {
  /* Tabela CRC-32 IEEE 802.3 (polinômio refletido 0xEDB88320) */
  const CRC_TABLE = (() => {
    const tbl = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      tbl[i] = c >>> 0;
    }
    return tbl;
  })();

  /* Codificação UTF-8 pura (usa TextEncoder quando disponível) */
  const utf8Encode = str => {
    const s = String(str ?? '');
    if (typeof TextEncoder === 'function') {
      return new TextEncoder().encode(s);
    }
    const bytes = [];
    for (let i = 0; i < s.length; i++) {
      let code = s.charCodeAt(i);
      if (code >= 0xD800 && code <= 0xDBFF && i + 1 < s.length) {
        const next = s.charCodeAt(i + 1);
        if (next >= 0xDC00 && next <= 0xDFFF) {
          code = 0x10000 + ((code - 0xD800) << 10) + (next - 0xDC00);
          i++;
        }
      }
      if (code <= 0x7F) {
        bytes.push(code);
      } else if (code <= 0x7FF) {
        bytes.push(0xC0 | (code >> 6), 0x80 | (code & 0x3F));
      } else if (code <= 0xFFFF) {
        bytes.push(0xE0 | (code >> 12), 0x80 | ((code >> 6) & 0x3F), 0x80 | (code & 0x3F));
      } else {
        bytes.push(
          0xF0 | (code >> 18),
          0x80 | ((code >> 12) & 0x3F),
          0x80 | ((code >> 6) & 0x3F),
          0x80 | (code & 0x3F)
        );
      }
    }
    return new Uint8Array(bytes);
  };

  /* CRC-32 exato (string ou Uint8Array) → inteiro sem sinal 32-bit */
  const crc32 = input => {
    const bytes = (input instanceof Uint8Array) ? input : utf8Encode(String(input ?? ''));
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  };

  /* Escapa caracteres XML e remove controles inválidos em XML 1.0 */
  const stripXmlCtrl = s => String(s ?? '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
  const escXml = s => stripXmlCtrl(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

  /* Guard contra CSV/Excel formula injection apenas para strings */
  const guardFormula = s => {
    const raw = stripXmlCtrl(s);
    if (!raw) return '';
    const ch = raw.charAt(0);
    if (ch === '=' || ch === '+' || ch === '-' || ch === '@') {
      return "'" + raw;
    }
    if ((ch === '\t' || ch === '\r') && raw.length > 1) {
      const ch2 = raw.charAt(1);
      if (ch2 === '=' || ch2 === '+' || ch2 === '-' || ch2 === '@') {
        return "'" + raw;
      }
    }
    return raw;
  };

  /* Sanitiza nome de aba Excel (<=31 chars, sem : \ / ? * [ ], sem colisão) */
  const sanitizeSheetName = (name, usedSet) => {
    const used = (usedSet instanceof Set) ? usedSet : new Set();
    let base = stripXmlCtrl(name)
      .replace(/[:\\/?*\[\]]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!base) base = 'Aba';
    if (base.length > 31) base = base.slice(0, 31).trim();
    if (!base) base = 'Aba';

    let candidate = base;
    let suffix = 2;
    while (used.has(candidate.toLowerCase())) {
      const tag = ` (${suffix})`;
      const maxBase = Math.max(1, 31 - tag.length);
      candidate = base.slice(0, maxBase).trim() + tag;
      suffix++;
    }
    used.add(candidate.toLowerCase());
    return candidate;
  };

  /* Converte índice de coluna 0-based para letra Excel (A, B, ..., Z, AA, ...) */
  const colLetter = idx => {
    let n = idx;
    let s = '';
    while (n >= 0) {
      s = String.fromCharCode((n % 26) + 65) + s;
      n = Math.floor(n / 26) - 1;
    }
    return s;
  };

  /* Serializa uma aba (headers + rows ou objects) em worksheet XML OOXML */
  const buildSheetXml = (sheetDef, sanitizeFormulas) => {
    const rawHeaders = Array.isArray(sheetDef?.headers) ? sheetDef.headers : [];
    const rawRows = Array.isArray(sheetDef?.rows) ? sheetDef.rows : [];
    const colCount = Math.max(
      rawHeaders.length,
      rawRows.reduce((mx, r) => Math.max(mx, Array.isArray(r) ? r.length : 0), 0)
    );
    const widths = new Array(Math.max(1, colCount)).fill(10);
    const numStyles = Array.isArray(sheetDef?.numStyles) ? sheetDef.numStyles : [];
    const freezeHeader = sheetDef?.freezeHeader !== false && rawHeaders.length > 0;
    const autoFilter = sheetDef?.autoFilter !== false && rawHeaders.length > 0 && rawRows.length > 0;

    const rowsXml = [];
    let xmlRowIdx = 1;

    /* Cabeçalho (estilo s="1": fundo escuro + negrito branco) */
    if (rawHeaders.length > 0) {
      const cells = [];
      for (let c = 0; c < rawHeaders.length; c++) {
        const txt = stripXmlCtrl(rawHeaders[c] ?? '');
        if (txt.length + 3 > widths[c]) widths[c] = Math.min(44, Math.max(8, txt.length + 3));
        const ref = colLetter(c) + xmlRowIdx;
        cells.push(`<c r="${ref}" t="inlineStr" s="1"><is><t xml:space="preserve">${escXml(txt)}</t></is></c>`);
      }
      rowsXml.push(`<row r="${xmlRowIdx}" ht="22" customHeight="1">${cells.join('')}</row>`);
      xmlRowIdx++;
    }

    /* Linhas de dados — null/undefined/NaN/Infinity são OMITIDOS (nunca viram 0 ou 'NaN') */
    let exportedRows = 0;
    for (let r = 0; r < rawRows.length; r++) {
      const row = rawRows[r];
      if (!Array.isArray(row)) continue;
      const cells = [];
      for (let c = 0; c < colCount; c++) {
        const val = row[c];
        if (val === null || val === undefined) continue;
        const ref = colLetter(c) + xmlRowIdx;
        if (typeof val === 'number') {
          if (!Number.isFinite(val)) continue;
          const styleId = numStyles[c] || 0;
          const sAttr = styleId > 0 ? ` s="${styleId}"` : '';
          const numStr = String(val);
          if (numStr.length + 2 > widths[c]) widths[c] = Math.min(44, Math.max(8, numStr.length + 2));
          cells.push(`<c r="${ref}" t="n"${sAttr}><v>${numStr}</v></c>`);
        } else if (typeof val === 'boolean') {
          const txt = val ? 'Sim' : 'Não';
          if (txt.length + 2 > widths[c]) widths[c] = Math.min(44, Math.max(8, txt.length + 2));
          cells.push(`<c r="${ref}" t="inlineStr"><is><t>${txt}</t></is></c>`);
        } else {
          const clean = sanitizeFormulas ? guardFormula(val) : stripXmlCtrl(val);
          if (!clean) continue;
          const displayLen = Math.min(clean.length, 40) + 2;
          if (displayLen > widths[c]) widths[c] = Math.min(44, Math.max(8, displayLen));
          const leadTrail = /^\s|\s$/.test(clean) ? ' xml:space="preserve"' : '';
          cells.push(`<c r="${ref}" t="inlineStr"><is><t${leadTrail}>${escXml(clean)}</t></is></c>`);
        }
      }
      if (cells.length > 0) {
        rowsXml.push(`<row r="${xmlRowIdx}">${cells.join('')}</row>`);
      }
      xmlRowIdx++;
      exportedRows++;
    }

    const lastCol = colLetter(Math.max(0, colCount - 1));
    const lastRow = Math.max(1, xmlRowIdx - 1);
    const dimRef = `A1:${lastCol}${lastRow}`;

    const colsXml = colCount > 0
      ? `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w.toFixed(1)}" customWidth="1"/>`).join('')}</cols>`
      : '';

    const viewsXml = freezeHeader
      ? '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
      : '<sheetViews><sheetView workbookViewId="0"/></sheetViews>';

    const autoFilterXml = autoFilter
      ? `<autoFilter ref="A1:${lastCol}${lastRow}"/>`
      : '';

    const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
      + `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">`
      + `<dimension ref="${dimRef}"/>`
      + viewsXml
      + `<sheetFormatPr defaultRowHeight="16"/>`
      + colsXml
      + `<sheetData>${rowsXml.join('')}</sheetData>`
      + autoFilterXml
      + `</worksheet>`;

    return { xml, rowCount: exportedRows };
  };

  /* Helper para escrita little-endian em DataView */
  const u16 = (view, off, val) => view.setUint16(off, val & 0xFFFF, true);
  const u32 = (view, off, val) => view.setUint32(off, val >>> 0, true);

  /* Empacotador ZIP STORE (método 0) — 100% compatível com PKZIP 2.0 */
  const buildZipStore = entries => {
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (let i = 0; i < entries.length; i++) {
      const nameBytes = utf8Encode(entries[i].name);
      const dataBytes = (entries[i].data instanceof Uint8Array) ? entries[i].data : utf8Encode(entries[i].data);
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      /* Local file header (30 bytes + name) */
      const lfh = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(lfh.buffer);
      u32(lv, 0, 0x04034B50); /* PK\x03\x04 */
      u16(lv, 4, 20);         /* version needed */
      u16(lv, 6, 0x0800);     /* UTF-8 flag */
      u16(lv, 8, 0);          /* method: STORE */
      u16(lv, 10, 0);         /* mod time */
      u16(lv, 12, 0x5821);    /* mod date (2024-01-01) */
      u32(lv, 14, crc);
      u32(lv, 18, size);      /* compressed size */
      u32(lv, 22, size);      /* uncompressed size */
      u16(lv, 26, nameBytes.length);
      u16(lv, 28, 0);         /* extra len */
      lfh.set(nameBytes, 30);

      localParts.push(lfh, dataBytes);

      /* Central directory header (46 bytes + name) */
      const cdh = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(cdh.buffer);
      u32(cv, 0, 0x02014B50); /* PK\x01\x02 */
      u16(cv, 4, 20);         /* version made by */
      u16(cv, 6, 20);         /* version needed */
      u16(cv, 8, 0x0800);     /* UTF-8 flag */
      u16(cv, 10, 0);         /* method: STORE */
      u16(cv, 12, 0);         /* mod time */
      u16(cv, 14, 0x5821);    /* mod date */
      u32(cv, 16, crc);
      u32(cv, 20, size);      /* compressed size */
      u32(cv, 24, size);      /* uncompressed size */
      u16(cv, 28, nameBytes.length);
      u16(cv, 30, 0);         /* extra len */
      u16(cv, 32, 0);         /* comment len */
      u16(cv, 34, 0);         /* disk start */
      u16(cv, 36, 0);         /* internal attr */
      u32(cv, 38, 0);         /* external attr */
      u32(cv, 42, offset);    /* local header offset */
      cdh.set(nameBytes, 46);

      centralParts.push(cdh);
      offset += lfh.length + dataBytes.length;
    }

    const cdSize = centralParts.reduce((s, p) => s + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    u32(ev, 0, 0x06054B50);   /* PK\x05\x06 */
    u16(ev, 4, 0);            /* disk num */
    u16(ev, 6, 0);            /* cd disk */
    u16(ev, 8, entries.length);
    u16(ev, 10, entries.length);
    u32(ev, 12, cdSize);
    u32(ev, 16, offset);
    u16(ev, 20, 0);           /* comment len */

    const totalLen = offset + cdSize + eocd.length;
    const out = new Uint8Array(totalLen);
    let pos = 0;
    for (let i = 0; i < localParts.length; i++) {
      out.set(localParts[i], pos);
      pos += localParts[i].length;
    }
    for (let i = 0; i < centralParts.length; i++) {
      out.set(centralParts[i], pos);
      pos += centralParts[i].length;
    }
    out.set(eocd, pos);
    return out;
  };

  /* Stylesheet OOXML mínimo e elegante (Obsidian header + formatos numéricos pt-BR) */
  const STYLES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
    + `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">`
    + `<numFmts count="2">`
    + `<numFmt numFmtId="164" formatCode="0.00"/>`
    + `<numFmt numFmtId="165" formatCode="#,##0"/>`
    + `</numFmts>`
    + `<fonts count="2">`
    + `<font><sz val="10"/><color rgb="FF111827"/><name val="Calibri"/></font>`
    + `<font><b/><sz val="10"/><color rgb="FFF8FAFC"/><name val="Calibri"/></font>`
    + `</fonts>`
    + `<fills count="3">`
    + `<fill><patternFill patternType="none"/></fill>`
    + `<fill><patternFill patternType="gray125"/></fill>`
    + `<fill><patternFill patternType="solid"><fgColor rgb="FF131B2E"/><bgColor indexed="64"/></patternFill></fill>`
    + `</fills>`
    + `<borders count="2">`
    + `<border><left/><right/><top/><bottom/><diagonal/></border>`
    + `<border><left/><right/><top/><bottom style="thin"><color rgb="FF334155"/></bottom><diagonal/></border>`
    + `</borders>`
    + `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>`
    + `<cellXfs count="5">`
    + `<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>`
    + `<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>`
    + `<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>`
    + `<xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>`
    + `<xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment wrapText="1"/></xf>`
    + `</cellXfs>`
    + `</styleSheet>`;

  const RELS_ROOT_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
    + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
    + `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>`
    + `</Relationships>`;

  /* Constrói os bytes completos de um arquivo .xlsx OOXML válido */
  const buildXlsxBytes = ({ sheets = [], sanitizeFormulas = true } = {}) => {
    const inputSheets = Array.isArray(sheets) && sheets.length > 0
      ? sheets
      : [{ name: 'Resumo', headers: ['Status'], rows: [['Sem registros para exportar']] }];

    const usedNames = new Set();
    const built = inputSheets.map((sh, i) => {
      const name = sanitizeSheetName(sh?.name || `Aba ${i + 1}`, usedNames);
      const { xml, rowCount } = buildSheetXml(sh || {}, sanitizeFormulas !== false);
      return { idx: i + 1, rId: `rId${i + 1}`, name, path: `xl/worksheets/sheet${i + 1}.xml`, xml, rowCount };
    });

    const stylesRId = `rId${built.length + 1}`;
    const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
      + `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">`
      + `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>`
      + `<Default Extension="xml" ContentType="application/xml"/>`
      + `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>`
      + `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>`
      + built.map(s => `<Override PartName="/${s.path}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')
      + `</Types>`;

    const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
      + `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">`
      + `<sheets>`
      + built.map(s => `<sheet name="${escXml(s.name)}" sheetId="${s.idx}" r:id="${s.rId}"/>`).join('')
      + `</sheets>`
      + `</workbook>`;

    const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
      + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
      + built.map(s => `<Relationship Id="${s.rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${s.idx}.xml"/>`).join('')
      + `<Relationship Id="${stylesRId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>`
      + `</Relationships>`;

    const zipEntries = [
      { name: '[Content_Types].xml', data: contentTypesXml },
      { name: '_rels/.rels', data: RELS_ROOT_XML },
      { name: 'xl/workbook.xml', data: workbookXml },
      { name: 'xl/_rels/workbook.xml.rels', data: workbookRelsXml },
      { name: 'xl/styles.xml', data: STYLES_XML },
      ...built.map(s => ({ name: s.path, data: s.xml }))
    ];

    return buildZipStore(zipEntries);
  };

  /* Dispara download no navegador e retorna diagnóstico estruturado */
  const exportWorkbook = ({ filename = 'flu-scout-export.xlsx', sheets = [], sanitizeFormulas = true } = {}) => {
    const cleanName = stripXmlCtrl(filename || 'flu-scout-export.xlsx')
      .replace(/[\\/:*?"<>|]+/g, '-')
      .replace(/\s+/g, ' ')
      .trim() || 'flu-scout-export.xlsx';
    const finalName = /\.xlsx$/i.test(cleanName) ? cleanName : `${cleanName}.xlsx`;
    const bytes = buildXlsxBytes({ sheets, sanitizeFormulas });
    const safeSheets = Array.isArray(sheets) ? sheets : [];
    const sheetCount = Math.max(1, safeSheets.length);
    const rowCount = safeSheets.reduce((acc, s) => acc + (Array.isArray(s?.rows) ? s.rows.length : 0), 0);

    try {
      if (typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' && typeof document !== 'undefined') {
        const blob = new Blob([bytes], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = finalName;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          try { if (a.parentNode) a.parentNode.removeChild(a); } catch (e) {}
          try { URL.revokeObjectURL(url); } catch (e) {}
        }, 1200);
      }
      return { ok: true, bytes, byteLength: bytes.length, sheetCount, rowCount, filename: finalName };
    } catch (err) {
      return { ok: false, error: err?.message || String(err), bytes, byteLength: bytes.length, sheetCount, rowCount, filename: finalName };
    }
  };

  return Object.freeze({
    sanitizeSheetName,
    crc32,
    buildXlsxBytes,
    exportWorkbook
  });
})();
