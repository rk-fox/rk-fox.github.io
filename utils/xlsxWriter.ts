// Gerador mínimo de .xlsx (sem dependências): várias abas, fórmulas com o valor já calculado,
// negrito, cor de fundo, formato de número, largura de coluna, linhas congeladas e células mescladas.

export interface CellStyle {
    bold?: boolean;
    size?: number;
    fill?: string; // RRGGBB
    format?: string;
    wrap?: boolean;
}
export interface Cell {
    v?: string | number | boolean | null;
    f?: string; // fórmula sem o "=". "v" é o resultado já calculado
    s?: CellStyle;
}
export interface Sheet {
    name: string;
    rows: (Cell | null)[][];
    widths: number[];
    freeze?: { cols: number; rows: number };
    merges?: string[];
    rowHeights?: Record<number, number>; // linha (a partir de 1) -> altura
    checkboxes?: { from: number; to: number }; // caixas de seleção de formulário na coluna A, ligadas à própria célula
    highlights?: { range: string; formula: string; fill: string }[]; // cor quando a fórmula é verdadeira
}

const esc = (x: string): string =>
    x.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const columnName = (index: number): string => {
    let n = index + 1;
    let name = '';
    while (n > 0) {
        name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
        n = Math.floor((n - 1) / 26);
    }
    return name;
};

const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
});
const crc32 = (data: Uint8Array): number => {
    let c = 0xffffffff;
    for (let i = 0; i < data.length; i++) c = crcTable[(c ^ data[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
};

// ZIP sem compressão
const zip = (files: [string, string][]): Uint8Array => {
    const enc = new TextEncoder();
    const parts: Uint8Array[] = [];
    const central: Uint8Array[] = [];
    let offset = 0;
    files.forEach(([path, text]) => {
        const name = enc.encode(path);
        const data = enc.encode(text);
        const common = new DataView(new ArrayBuffer(26));
        common.setUint16(0, 20, true); // versão
        common.setUint16(2, 0x0800, true); // nomes em UTF-8
        common.setUint16(8, 0x21, true); // data fixa: 01/01/1980
        common.setUint32(10, crc32(data), true);
        common.setUint32(14, data.length, true);
        common.setUint32(18, data.length, true);
        common.setUint16(22, name.length, true);
        const fields = new Uint8Array(common.buffer);
        const start = offset;
        [new Uint8Array([0x50, 0x4b, 3, 4]), fields, name, data].forEach(p => { parts.push(p); offset += p.length; });
        const tail = new DataView(new ArrayBuffer(14));
        tail.setUint32(10, start, true);
        central.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0]), fields, new Uint8Array(tail.buffer), name);
    });
    const centralSize = central.reduce((acc, p) => acc + p.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, centralSize, true);
    end.setUint32(16, offset, true);
    const all = [...parts, ...central, new Uint8Array(end.buffer)];
    const out = new Uint8Array(all.reduce((acc, p) => acc + p.length, 0));
    let pos = 0;
    all.forEach(p => { out.set(p, pos); pos += p.length; });
    return out;
};

// Caixas de seleção de formulário (VML): um clique no Excel de computador, inclusive nas versões sem a caixa nativa
const checkboxVml = (sheetIndex: number, sheetName: string, from: number, to: number): string => {
    const shapes = Array.from({ length: to - from + 1 }, (_, i) => {
        const row = from + i;
        return `<v:shape id="_x0000_s${(sheetIndex + 1) * 1024 + 1 + i}" type="#_x0000_t201" style="position:absolute;z-index:${i + 1}" filled="f" fillcolor="window [65]" stroked="f" strokecolor="windowText [64]" o:insetmode="auto"><v:path shadowok="t" strokeok="t" fillok="t"/><o:lock v:ext="edit" rotation="t"/><v:textbox style="mso-direction-alt:auto" o:singleclick="f"><div style="text-align:left"></div></v:textbox><x:ClientData ObjectType="Checkbox"><x:SizeWithCells/><x:Anchor>0, 18, ${row - 1}, 1, 0, 42, ${row}, 0</x:Anchor><x:AutoFill>False</x:AutoFill><x:AutoLine>False</x:AutoLine><x:TextVAlign>Center</x:TextVAlign><x:FmlaLink>${esc(`'${sheetName.replace(/'/g, "''")}'!$A$${row}`)}</x:FmlaLink><x:NoThreeD/></x:ClientData></v:shape>`;
    }).join('');
    return `<xml xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><o:shapelayout v:ext="edit"><o:idmap v:ext="edit" data="${sheetIndex + 1}"/></o:shapelayout><v:shapetype id="_x0000_t201" coordsize="21600,21600" o:spt="201" path="m,l,21600r21600,l21600,xe"><v:stroke joinstyle="miter"/><v:path shadowok="f" o:extrusionok="f" strokeok="f" fillok="f" o:connecttype="rect"/><o:lock v:ext="edit" shapetype="t"/></v:shapetype>${shapes}</xml>`;
};

export const buildXlsx = (sheets: Sheet[]): Uint8Array => {
    const strings = new Map<string, number>();
    const stringId = (x: string): number => {
        if (!strings.has(x)) strings.set(x, strings.size);
        return strings.get(x)!;
    };
    const unique = (list: string[], x: string): number => {
        const i = list.indexOf(x);
        return i >= 0 ? i : list.push(x) - 1;
    };
    const fonts = ['<font><sz val="11"/><name val="Calibri"/></font>'];
    const fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'];
    const formats: string[] = [];
    const dxfs: string[] = [];
    const xfs = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'];
    const styleId = (s?: CellStyle): number => {
        if (!s) return 0;
        const font = unique(fonts, `<font>${s.bold ? '<b/>' : ''}<sz val="${s.size || 11}"/><name val="Calibri"/></font>`);
        const fill = s.fill ? unique(fills, `<fill><patternFill patternType="solid"><fgColor rgb="FF${s.fill}"/><bgColor indexed="64"/></patternFill></fill>`) : 0;
        const fmt = s.format ? 164 + unique(formats, s.format) : 0;
        return unique(xfs, `<xf numFmtId="${fmt}" fontId="${font}" fillId="${fill}" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1"${s.wrap ? ' applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' : '/>'}`);
    };

    const sheetXml = sheets.map((sheet, index) => {
        const rows = sheet.rows.map((row, r) => {
            const cells = row.map((cell, c) => {
                if (!cell || ((cell.v === undefined || cell.v === null) && !cell.f)) return '';
                const attrs = `r="${columnName(c)}${r + 1}" s="${styleId(cell.s)}"`;
                const f = cell.f ? `<f>${esc(cell.f)}</f>` : '';
                if (typeof cell.v === 'boolean') return `<c ${attrs} t="b">${f}<v>${cell.v ? 1 : 0}</v></c>`;
                if (typeof cell.v === 'number') return `<c ${attrs}>${f}<v>${cell.v}</v></c>`;
                return `<c ${attrs} t="s"><v>${stringId(String(cell.v ?? ''))}</v></c>`;
            }).join('');
            const h = sheet.rowHeights?.[r + 1];
            return `<row r="${r + 1}"${h ? ` ht="${h}" customHeight="1"` : ''}>${cells}</row>`;
        }).join('');
        const fz = sheet.freeze;
        const pane = fz
            ? `<pane${fz.cols ? ` xSplit="${fz.cols}"` : ''}${fz.rows ? ` ySplit="${fz.rows}"` : ''} topLeftCell="${columnName(fz.cols)}${fz.rows + 1}" activePane="${fz.cols && fz.rows ? 'bottomRight' : fz.rows ? 'bottomLeft' : 'topRight'}" state="frozen"/>`
            : '';
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            + `<sheetViews><sheetView workbookViewId="0"${index === 0 ? ' tabSelected="1"' : ''}>${pane}</sheetView></sheetViews>`
            + `<cols>${sheet.widths.map((w, c) => `<col min="${c + 1}" max="${c + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>`
            + `<sheetData>${rows}</sheetData>`
            + (sheet.merges?.length ? `<mergeCells count="${sheet.merges.length}">${sheet.merges.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : '')
            + (sheet.highlights || []).map((h, i) => `<conditionalFormatting sqref="${h.range}"><cfRule type="expression" dxfId="${unique(dxfs, `<dxf><fill><patternFill patternType="solid"><fgColor rgb="FF${h.fill}"/><bgColor rgb="FF${h.fill}"/></patternFill></fill></dxf>`)}" priority="${i + 1}"><formula>${esc(h.formula)}</formula></cfRule></conditionalFormatting>`).join('')
            + (sheet.checkboxes ? '<legacyDrawing r:id="rId1"/>' : '')
            + '</worksheet>';
    });

    const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    const main = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
    const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const pkg = 'http://schemas.openxmlformats.org/package/2006';
    const type = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
    const n = sheets.length;
    return zip([
        ['[Content_Types].xml', `${head}<Types xmlns="${pkg}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="vml" ContentType="application/vnd.openxmlformats-officedocument.vmlDrawing"/><Override PartName="/xl/workbook.xml" ContentType="${type}.sheet.main+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${type}.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="${type}.styles+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="${type}.sharedStrings+xml"/></Types>`],
        ['_rels/.rels', `${head}<Relationships xmlns="${pkg}/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
        ['xl/workbook.xml', `${head}<workbook xmlns="${main}" xmlns:r="${rel}"><sheets>${sheets.map((s, i) => `<sheet name="${esc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
        ['xl/_rels/workbook.xml.rels', `${head}<Relationships xmlns="${pkg}/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${rel}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${n + 1}" Type="${rel}/styles" Target="styles.xml"/><Relationship Id="rId${n + 2}" Type="${rel}/sharedStrings" Target="sharedStrings.xml"/></Relationships>`],
        ...sheetXml.map((x, i) => [`xl/worksheets/sheet${i + 1}.xml`, x] as [string, string]),
        ...sheets.flatMap((s, i): [string, string][] => (s.checkboxes ? [
            [`xl/worksheets/_rels/sheet${i + 1}.xml.rels`, `${head}<Relationships xmlns="${pkg}/relationships"><Relationship Id="rId1" Type="${rel}/vmlDrawing" Target="../drawings/vmlDrawing${i + 1}.vml"/></Relationships>`],
            [`xl/drawings/vmlDrawing${i + 1}.vml`, checkboxVml(i, s.name, s.checkboxes.from, s.checkboxes.to)]
        ] : [])),
        ['xl/styles.xml', `${head}<styleSheet xmlns="${main}">${formats.length ? `<numFmts count="${formats.length}">${formats.map((f, i) => `<numFmt numFmtId="${164 + i}" formatCode="${esc(f)}"/>`).join('')}</numFmts>` : ''}<fonts count="${fonts.length}">${fonts.join('')}</fonts><fills count="${fills.length}">${fills.join('')}</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>${dxfs.length ? `<dxfs count="${dxfs.length}">${dxfs.join('')}</dxfs>` : ''}</styleSheet>`],
        ['xl/sharedStrings.xml', `${head}<sst xmlns="${main}" uniqueCount="${strings.size}">${[...strings.keys()].map(x => `<si><t xml:space="preserve">${esc(x)}</t></si>`).join('')}</sst>`]
    ]);
};
