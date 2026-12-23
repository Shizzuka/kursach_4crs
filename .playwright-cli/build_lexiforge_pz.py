#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Генератор пояснительной записки (ПЗ) для веб-приложения LexiForge
в форматах OOXML (.docx) и Markdown (.md) в соответствии с требованиями БГТУ.
Использует только стандартную библиотеку Python 3 (zipfile, struct, xml.etree).
"""

import os
import re
import struct
import zipfile
from xml.sax.saxutils import escape
import xml.etree.ElementTree as ET

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
ASSETS_DIR = os.path.join(ROOT, '.playwright-cli', 'pz_assets')
DOCS_DIR = os.path.join(ROOT, 'docs')
OUT_DOCX = os.path.join(DOCS_DIR, 'LexiForge_PZ_2026.docx')
OUT_MD = os.path.join(DOCS_DIR, 'LexiForge_PZ_2026.md')


def no_yo(text: str) -> str:
    """Строгое соблюдение требования БГТУ: запрет буквы 'е' с точками."""
    return text.replace('ё', 'е').replace('Ё', 'Е')


def read_file_lines(rel_path: str, start: int = 1, end: int | None = None) -> str:
    full = os.path.join(ROOT, rel_path)
    with open(full, 'r', encoding='utf-8') as f:
        lines = f.read().splitlines()
    slice_lines = lines[start - 1 : end]
    return no_yo('\n'.join(slice_lines))


def wrap_code_line(line: str, width: int = 66) -> list[str]:
    """Мягкий перенос длинных строк кода для аккуратного размещения в Courier New 12 пт."""
    expanded = line.expandtabs(2)
    if len(expanded) <= width:
        return [expanded]
    indent = len(expanded) - len(expanded.lstrip(' '))
    cont_indent = ' ' * min(indent + 2, 12)
    parts = []
    cur = expanded
    first = True
    while len(cur) > width:
        cut = cur.rfind(' ', 1, width)
        if cut < width // 2:
            cut = width
        parts.append(cur[:cut].rstrip())
        rest = cur[cut:].lstrip(' ')
        cur = (cont_indent if first else cont_indent) + rest
        first = False
    if cur:
        parts.append(cur)
    return parts


def get_png_size(path: str) -> tuple[int, int]:
    with open(path, 'rb') as f:
        header = f.read(24)
    if header[:8] != b'\x89PNG\r\n\x1a\n':
        raise ValueError(f'Not a PNG: {path}')
    w, h = struct.unpack('>II', header[16:24])
    return w, h


def cm_to_emu(cm: float) -> int:
    return int(round(cm * 360000))


def cm_to_twip(cm: float) -> int:
    return int(round(cm * 566.929133858))


def pt_to_twip(pt: float) -> int:
    return int(round(pt * 20))


class DocumentBuilder:
    def __init__(self):
        self.sections: list[dict] = []
        self.current_section: dict | None = None
        self.media: list[tuple[str, str, str]] = []  # (rId, filename_in_zip, abs_path)
        self.rid_counter = 10
        self.docpr_counter = 1
        self.bookmark_counter = 1
        self.toc_entries: list[tuple[int, str, str, int]] = []  # (level, title, bm_name, est_page)
        self.md_lines: list[str] = []
        self.table_count = 0
        self.figure_count = 0
        self.listing_count = 0
        self.appendix_count = 0
        self.source_count = 0
        self.last_block_type: dict[str, str] = {}

    def start_section(self, hide_first_page_num: bool = True, blank_page: bool = False):
        sec = {
            'elements': [],
            'hide_first': hide_first_page_num,
            'blank': blank_page,
            'last_type': 'none',
            'name': f'sec_{len(self.sections) + 1}',
        }
        self.sections.append(sec)
        self.current_section = sec
        return sec

    def _add_xml(self, xml: str, btype: str):
        assert self.current_section is not None
        self.current_section['elements'].append((btype, xml))
        self.current_section['last_type'] = btype

    def add_bookmark(self, name: str) -> tuple[str, str]:
        bid = self.bookmark_counter
        self.bookmark_counter += 1
        return (
            f'<w:bookmarkStart w:id="{bid}" w:name="{escape(name)}"/>',
            f'<w:bookmarkEnd w:id="{bid}"/>',
        )

    def add_spacer(self, pt_height: float = 12):
        tw = pt_to_twip(pt_height)
        xml = (
            f'<w:p><w:pPr><w:spacing w:before="0" w:after="{tw}" w:line="20" w:lineRule="exact"/>'
            f'<w:suppressAutoHyphens/></w:pPr></w:p>'
        )
        self._add_xml(xml, 'spacer')

    def add_p(
        self,
        text: str,
        indent: bool = True,
        align: str = 'both',
        bold: bool = False,
        italic: bool = False,
        size_pt: float = 14,
        before_pt: float = 0,
        after_pt: float = 0,
        suppress_hyphens: bool = False,
        keep_next: bool = False,
        font: str = 'Times New Roman',
        md_prefix: str = '',
    ):
        clean = no_yo(text)
        sz = int(round(size_pt * 2))
        ind_xml = f'<w:ind w:firstLine="{cm_to_twip(1.25)}"/>' if indent else '<w:ind w:firstLine="0"/>'
        hyph_xml = '<w:suppressAutoHyphens/>' if suppress_hyphens else ''
        kn_xml = '<w:keepNext/>' if keep_next else ''
        b_xml = '<w:b/><w:bCs/>' if bold else ''
        i_xml = '<w:i/><w:iCs/>' if italic else ''
        xml = (
            f'<w:p>'
            f'<w:pPr><w:jc w:val="{align}"/>{ind_xml}'
            f'<w:spacing w:before="{pt_to_twip(before_pt)}" w:after="{pt_to_twip(after_pt)}" '
            f'w:line="240" w:lineRule="auto"/>{hyph_xml}{kn_xml}</w:pPr>'
            f'<w:r><w:rPr><w:rFonts w:ascii="{font}" w:hAnsi="{font}" w:cs="{font}"/>'
            f'{b_xml}{i_xml}<w:sz w:val="{sz}"/><w:szCs w:val="{sz}"/></w:rPr>'
            f'<w:t xml:space="preserve">{escape(clean)}</w:t></w:r>'
            f'</w:p>'
        )
        self._add_xml(xml, 'text')
        if clean.strip():
            self.md_lines.append(f'{md_prefix}{clean}\n')

    def add_rich_p(self, runs: list[tuple[str, bool, bool]], indent: bool = True, align: str = 'both', before_pt: float = 0, after_pt: float = 0):
        ind_xml = f'<w:ind w:firstLine="{cm_to_twip(1.25)}"/>' if indent else '<w:ind w:firstLine="0"/>'
        run_xmls = []
        md_parts = []
        for txt, bold, italic in runs:
            clean = no_yo(txt)
            b_xml = '<w:b/><w:bCs/>' if bold else ''
            i_xml = '<w:i/><w:iCs/>' if italic else ''
            run_xmls.append(
                f'<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>'
                f'{b_xml}{i_xml}<w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr>'
                f'<w:t xml:space="preserve">{escape(clean)}</w:t></w:r>'
            )
            if bold and italic:
                md_parts.append(f'***{clean}***')
            elif bold:
                md_parts.append(f'**{clean}**')
            elif italic:
                md_parts.append(f'*{clean}*')
            else:
                md_parts.append(clean)
        xml = (
            f'<w:p><w:pPr><w:jc w:val="{align}"/>{ind_xml}'
            f'<w:spacing w:before="{pt_to_twip(before_pt)}" w:after="{pt_to_twip(after_pt)}" '
            f'w:line="240" w:lineRule="auto"/></w:pPr>{"".join(run_xmls)}</w:p>'
        )
        self._add_xml(xml, 'text')
        self.md_lines.append(''.join(md_parts) + '\n')

    def add_list_item(self, text: str, prefix: str = '– '):
        self.add_p(f'{prefix}{text}', indent=True, align='both', md_prefix='')

    def add_heading(
        self,
        title: str,
        level: int = 1,
        centered: bool = False,
        bm_name: str | None = None,
        add_to_toc: bool = True,
        est_page: int = 1,
        before_pt: float = 18,
        after_pt: float = 12,
        new_section: bool = False,
    ):
        clean = no_yo(title)
        if new_section:
            if self.current_section is not None and self.current_section['last_type'] in ('table', 'figure', 'listing'):
                raise RuntimeError(
                    f'БГТУ нарушение: предыдущий раздел закончился объектом ({self.current_section["last_type"]}) перед "{clean}"'
                )
            self.start_section(hide_first_page_num=True)
        else:
            if (
                self.current_section is not None
                and self.current_section['last_type'] in ('table', 'figure', 'listing')
                and level <= 3
            ):
                raise RuntimeError(
                    f'БГТУ нарушение: перед заголовком "{clean}" оказался объект ({self.current_section["last_type"]}) без завершающего абзаца!'
                )

        if bm_name is None:
            bm_name = f'bm_{self.bookmark_counter}'
        bs, be = self.add_bookmark(bm_name)
        if add_to_toc:
            self.toc_entries.append((level, clean, bm_name, est_page))

        align = 'center' if centered else 'left'
        ind_xml = '<w:ind w:firstLine="0"/>' if centered else f'<w:ind w:firstLine="{cm_to_twip(1.25)}"/>'
        outline_lvl = max(0, min(2, level - 1))
        xml = (
            f'<w:p>'
            f'<w:pPr><w:jc w:val="{align}"/>{ind_xml}'
            f'<w:spacing w:before="{pt_to_twip(before_pt)}" w:after="{pt_to_twip(after_pt)}" '
            f'w:line="240" w:lineRule="auto"/>'
            f'<w:suppressAutoHyphens/><w:keepNext/>'
            f'<w:outlineLvl w:val="{outline_lvl}"/></w:pPr>'
            f'{bs}<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>'
            f'<w:b/><w:bCs/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr>'
            f'<w:t xml:space="preserve">{escape(clean)}</w:t></w:r>{be}'
            f'</w:p>'
        )
        self._add_xml(xml, 'heading')
        hashes = '#' * min(4, level + (0 if not centered else 0))
        if centered:
            self.md_lines.append(f'\n## {clean}\n')
        else:
            self.md_lines.append(f'\n{hashes} {clean}\n')

    def add_table(
        self,
        caption: str,
        headers: list[str],
        rows: list[list[str]],
        col_widths_cm: list[float],
        font_pt: float = 12,
        count_table: bool = True,
        align_cols: list[str] | None = None,
    ):
        if count_table:
            self.table_count += 1
        clean_cap = no_yo(caption)
        # Подпись слева без отступа, 14 пт перед подписью, 0 пт до таблицы
        cap_xml = (
            f'<w:p><w:pPr><w:jc w:val="left"/><w:ind w:firstLine="0"/>'
            f'<w:spacing w:before="280" w:after="0" w:line="240" w:lineRule="auto"/>'
            f'<w:suppressAutoHyphens/><w:keepNext/></w:pPr>'
            f'<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>'
            f'<w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr>'
            f'<w:t xml:space="preserve">{escape(clean_cap)}</w:t></w:r></w:p>'
        )
        self._add_xml(cap_xml, 'table_caption')

        total_tw = sum(cm_to_twip(c) for c in col_widths_cm)
        col_tws = [cm_to_twip(c) for c in col_widths_cm]
        # Корректировка до 9355 twips (16.5 см)
        diff = 9355 - total_tw
        if abs(diff) > 0:
            col_tws[-1] += diff
            total_tw = 9355

        grid_xml = ''.join(f'<w:gridCol w:w="{w}"/>' for w in col_tws)
        sz = int(round(font_pt * 2))

        def make_row(cells: list[str], is_header: bool) -> str:
            tr_pr = '<w:trPr><w:cantSplit/>' + ('<w:tblHeader/>' if is_header else '') + '</w:trPr>'
            tcs = []
            for idx, val in enumerate(cells):
                cval = no_yo(str(val))
                w = col_tws[idx]
                jc = 'center' if is_header else (align_cols[idx] if align_cols else 'left')
                b_tag = '<w:b/><w:bCs/>' if is_header else ''
                tc_lines = cval.split('\n')
                ps = []
                for li, line in enumerate(tc_lines):
                    ps.append(
                        f'<w:p><w:pPr><w:jc w:val="{jc}"/><w:ind w:firstLine="0"/>'
                        f'<w:spacing w:before="20" w:after="20" w:line="220" w:lineRule="auto"/>'
                        f'<w:suppressAutoHyphens/></w:pPr>'
                        f'<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>'
                        f'{b_tag}<w:sz w:val="{sz}"/><w:szCs w:val="{sz}"/></w:rPr>'
                        f'<w:t xml:space="preserve">{escape(line)}</w:t></w:r></w:p>'
                    )
                tcs.append(
                    f'<w:tc><w:tcPr><w:tcW w:w="{w}" w:type="dxa"/>'
                    f'<w:tcMar><w:top w:w="50" w:type="dxa"/><w:bottom w:w="50" w:type="dxa"/>'
                    f'<w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tcMar>'
                    f'<w:vAlign w:val="center"/></w:tcPr>{"".join(ps)}</w:tc>'
                )
            return f'<w:tr>{tr_pr}{"".join(tcs)}</w:tr>'

        tbl_xml = (
            f'<w:tbl><w:tblPr>'
            f'<w:tblW w:w="{total_tw}" w:type="dxa"/>'
            f'<w:tblLayout w:type="fixed"/>'
            f'<w:tblBorders>'
            f'<w:top w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
            f'<w:left w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
            f'<w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
            f'<w:right w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
            f'<w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
            f'<w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
            f'</w:tblBorders>'
            f'</w:tblPr>'
            f'<w:tblGrid>{grid_xml}</w:tblGrid>'
            f'{make_row(headers, True)}'
            f'{"".join(make_row(r, False) for r in rows)}'
            f'</w:tbl>'
        )
        self._add_xml(tbl_xml, 'table')
        # 14 пт после таблицы
        after_xml = (
            '<w:p><w:pPr><w:spacing w:before="0" w:after="280" w:line="20" w:lineRule="exact"/>'
            '<w:suppressAutoHyphens/></w:pPr></w:p>'
        )
        self._add_xml(after_xml, 'table')

        # Markdown
        self.md_lines.append(f'**{clean_cap}**\n')
        self.md_lines.append('| ' + ' | '.join(no_yo(h) for h in headers) + ' |')
        self.md_lines.append('| ' + ' | '.join('---' for _ in headers) + ' |')
        for r in rows:
            self.md_lines.append('| ' + ' | '.join(no_yo(str(c)).replace('\n', ' ') for c in r) + ' |')
        self.md_lines.append('')

    def add_listing(self, caption: str, code: str, wrap_width: int = 66, font_pt: float = 12):
        self.listing_count += 1
        clean_cap = no_yo(caption)
        clean_code = no_yo(code.rstrip('\n'))
        wrapped_lines: list[str] = []
        for raw_line in clean_code.splitlines():
            wrapped_lines.extend(wrap_code_line(raw_line, wrap_width))

        sz = int(round(font_pt * 2))
        code_ps = []
        for ln in wrapped_lines:
            code_ps.append(
                f'<w:p><w:pPr><w:jc w:val="left"/><w:ind w:firstLine="0"/>'
                f'<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>'
                f'<w:suppressAutoHyphens/></w:pPr>'
                f'<w:r><w:rPr><w:rFonts w:ascii="Courier New" w:hAnsi="Courier New" w:cs="Courier New"/>'
                f'<w:sz w:val="{sz}"/><w:szCs w:val="{sz}"/></w:rPr>'
                f'<w:t xml:space="preserve">{escape(ln if ln else " ")}</w:t></w:r></w:p>'
            )

        # 14 пт перед рамкой листинга
        pre_xml = (
            '<w:p><w:pPr><w:spacing w:before="0" w:after="280" w:line="20" w:lineRule="exact"/>'
            '<w:suppressAutoHyphens/><w:keepNext/></w:pPr></w:p>'
        )
        self._add_xml(pre_xml, 'listing_pre')

        # Одноячеечная таблица с cantSplit — перенос листинга на другую страницу ЗАПРЕЩЕН
        tbl_xml = (
            f'<w:tbl><w:tblPr>'
            f'<w:tblW w:w="9355" w:type="dxa"/>'
            f'<w:tblLayout w:type="fixed"/>'
            f'<w:tblBorders>'
            f'<w:top w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
            f'<w:left w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
            f'<w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
            f'<w:right w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
            f'</w:tblBorders>'
            f'</w:tblPr>'
            f'<w:tblGrid><w:gridCol w:w="9355"/></w:tblGrid>'
            f'<w:tr><w:trPr><w:cantSplit/></w:trPr>'
            f'<w:tc><w:tcPr><w:tcW w:w="9355" w:type="dxa"/>'
            f'<w:tcMar><w:top w:w="80" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/>'
            f'<w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tcMar>'
            f'</w:tcPr>{"".join(code_ps)}</w:tc></w:tr></w:tbl>'
        )
        self._add_xml(tbl_xml, 'listing_box')

        # Подпись 6 пт после рамки, 14 пт после подписи
        cap_xml = (
            f'<w:p><w:pPr><w:jc w:val="center"/><w:ind w:firstLine="0"/>'
            f'<w:spacing w:before="120" w:after="280" w:line="240" w:lineRule="auto"/>'
            f'<w:suppressAutoHyphens/></w:pPr>'
            f'<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>'
            f'<w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr>'
            f'<w:t xml:space="preserve">{escape(clean_cap)}</w:t></w:r></w:p>'
        )
        self._add_xml(cap_xml, 'listing')

        self.md_lines.append(f'```ts\n{clean_code}\n```\n\n*{clean_cap}*\n')

    def add_figure(
        self,
        filename: str,
        caption: str,
        max_w_cm: float = 15.8,
        max_h_cm: float = 19.5,
        border: bool = True,
    ):
        abs_path = os.path.join(ASSETS_DIR, filename)
        if not os.path.exists(abs_path):
            raise FileNotFoundError(f'Missing image asset: {abs_path}')
        self.figure_count += 1
        px_w, px_h = get_png_size(abs_path)
        aspect = px_h / px_w
        w_cm = max_w_cm
        h_cm = w_cm * aspect
        if h_cm > max_h_cm:
            h_cm = max_h_cm
            w_cm = h_cm / aspect

        cx = cm_to_emu(w_cm)
        cy = cm_to_emu(h_cm)

        rid = f'rId{self.rid_counter}'
        self.rid_counter += 1
        zip_name = f'media/img_{len(self.media) + 1}_{filename}'
        self.media.append((rid, zip_name, abs_path))

        docpr_id = self.docpr_counter
        self.docpr_counter += 1
        clean_cap = no_yo(caption)

        ln_xml = (
            '<a:ln w="6350"><a:solidFill><a:srgbClr val="333333"/></a:solidFill></a:ln>'
            if border
            else '<a:ln><a:noFill/></a:ln>'
        )

        img_xml = (
            f'<w:p><w:pPr><w:jc w:val="center"/><w:ind w:firstLine="0"/>'
            f'<w:spacing w:before="280" w:after="120" w:line="240" w:lineRule="auto"/>'
            f'<w:suppressAutoHyphens/><w:keepNext/></w:pPr>'
            f'<w:r><w:drawing>'
            f'<wp:inline distT="0" distB="0" distL="0" distR="0" '
            f'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">'
            f'<wp:extent cx="{cx}" cy="{cy}"/>'
            f'<wp:docPr id="{docpr_id}" name="Picture {docpr_id}" descr="{escape(clean_cap)}"/>'
            f'<wp:cNvGraphicFramePr>'
            f'<a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/>'
            f'</wp:cNvGraphicFramePr>'
            f'<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
            f'<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
            f'<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">'
            f'<pic:nvPicPr>'
            f'<pic:cNvPr id="{docpr_id}" name="{escape(filename)}"/>'
            f'<pic:cNvPicPr/>'
            f'</pic:nvPicPr>'
            f'<pic:blipFill>'
            f'<a:blip r:embed="{rid}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/>'
            f'<a:stretch><a:fillRect/></a:stretch>'
            f'</pic:blipFill>'
            f'<pic:spPr>'
            f'<a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm>'
            f'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>'
            f'{ln_xml}'
            f'</pic:spPr>'
            f'</pic:pic></a:graphicData></a:graphic>'
            f'</wp:inline></w:drawing></w:r></w:p>'
        )
        self._add_xml(img_xml, 'figure_img')

        cap_xml = (
            f'<w:p><w:pPr><w:jc w:val="center"/><w:ind w:firstLine="0"/>'
            f'<w:spacing w:before="0" w:after="280" w:line="240" w:lineRule="auto"/>'
            f'<w:suppressAutoHyphens/></w:pPr>'
            f'<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>'
            f'<w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr>'
            f'<w:t xml:space="preserve">{escape(clean_cap)}</w:t></w:r></w:p>'
        )
        self._add_xml(cap_xml, 'figure')

        self.md_lines.append(f'![{clean_cap}](../.playwright-cli/pz_assets/{filename})\n\n*{clean_cap}*\n')

    def add_page_break(self):
        self._add_xml('<w:p><w:r><w:br w:type="page"/></w:r></w:p>', 'break')

    def build_toc_xml_placeholder(self) -> str:
        """Создает оглавление с точками-заполнителями и автообновляемыми полями PAGEREF."""
        rows_xml = []
        for level, title, bm_name, est_page in self.toc_entries:
            clean = no_yo(title)
            left_ind = 0 if level == 1 else (400 if level == 2 else 780)
            rows_xml.append(
                f'<w:p><w:pPr>'
                f'<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9355"/></w:tabs>'
                f'<w:ind w:left="{left_ind}" w:firstLine="0"/>'
                f'<w:spacing w:before="20" w:after="20" w:line="240" w:lineRule="auto"/>'
                f'<w:suppressAutoHyphens/></w:pPr>'
                f'<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>'
                f'<w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr>'
                f'<w:t xml:space="preserve">{escape(clean)}</w:t></w:r>'
                f'<w:r><w:tab/></w:r>'
                f'<w:r><w:fldChar w:fldCharType="begin"/></w:r>'
                f'<w:r><w:instrText xml:space="preserve"> PAGEREF {escape(bm_name)} \\h </w:instrText></w:r>'
                f'<w:r><w:fldChar w:fldCharType="separate"/></w:r>'
                f'<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>'
                f'<w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr><w:t>{est_page}</w:t></w:r>'
                f'<w:r><w:fldChar w:fldCharType="end"/></w:r>'
                f'</w:p>'
            )
        return ''.join(rows_xml)

    def _sect_pr(self, hide_first: bool, is_last: bool, restart_page_num: bool = False) -> str:
        # Поля БГТУ: верхнее 2 см (1134), нижнее 2 см (1134), правое 1.5 см (850), левое 3 см (1701)
        pg_num = '<w:pgNumType w:start="1"/>' if restart_page_num else ''
        title_pg = '<w:titlePg/>' if hide_first else ''
        hdr_refs = (
            '<w:headerReference w:type="default" r:id="rIdHdrNum"/>'
            '<w:headerReference w:type="first" r:id="rIdHdrEmpty"/>'
        )
        type_xml = '' if is_last else ''
        return (
            f'<w:sectPr>'
            f'{hdr_refs}'
            f'<w:pgSz w:w="11906" w:h="16838"/>'
            f'<w:pgMar w:top="1134" w:right="850" w:bottom="1134" w:left="1701" '
            f'w:header="567" w:footer="567" w:gutter="0"/>'
            f'{pg_num}'
            f'{title_pg}'
            f'{type_xml}'
            f'</w:sectPr>'
        )

    def assemble_document_xml(self, toc_section_index: int, ref_stats_placeholder: str) -> str:
        body_parts = []
        toc_xml = self.build_toc_xml_placeholder()
        for idx, sec in enumerate(self.sections):
            is_last = idx == len(self.sections) - 1
            for btype, xml in sec['elements']:
                if btype == 'TOC_SLOT':
                    body_parts.append(toc_xml)
                elif btype == 'REF_STATS_SLOT':
                    body_parts.append(xml.replace('__REF_STATS__', escape(no_yo(ref_stats_placeholder))))
                else:
                    body_parts.append(xml)

            sect_pr = self._sect_pr(
                hide_first=sec['hide_first'],
                is_last=is_last,
                restart_page_num=(idx == 0),
            )
            if not is_last:
                body_parts.append(f'<w:p><w:pPr>{sect_pr}</w:pPr></w:p>')
            else:
                body_parts.append(sect_pr)

        return (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<w:document '
            'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
            'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" '
            'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
            'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">'
            f'<w:body>{"".join(body_parts)}</w:body>'
            '</w:document>'
        )

    def save(self, toc_section_index: int):
        os.makedirs(DOCS_DIR, exist_ok=True)
        # Проверка, что ни одна секция не заканчивается таблицей, рисунком или листингом
        for idx, sec in enumerate(self.sections):
            if sec['last_type'] in ('table', 'figure', 'listing'):
                raise RuntimeError(
                    f'БГТУ нарушение: раздел #{idx + 1} заканчивается на {sec["last_type"]} без завершающего текста!'
                )

        def plural(n: int, one: str, few: str, many: str) -> str:
            n10 = n % 10
            n100 = n % 100
            if n10 == 1 and n100 != 11:
                return f'{n} {one}'
            if 2 <= n10 <= 4 and not (12 <= n100 <= 14):
                return f'{n} {few}'
            return f'{n} {many}'

        # Точная сводка для реферата
        ref_stats = (
            f'Пояснительная записка содержит {plural(self.figure_count, "иллюстрацию", "иллюстрации", "иллюстраций")}, '
            f'{plural(self.table_count, "таблицу", "таблицы", "таблиц")}, '
            f'{plural(self.listing_count, "листинг", "листинга", "листингов")} программного кода, '
            f'{plural(self.source_count, "использованный источник", "использованных источника", "использованных источников")} и '
            f'{plural(self.appendix_count, "приложение", "приложения", "приложений")}.'
        )

        doc_xml = self.assemble_document_xml(toc_section_index, ref_stats)

        # Проверка XML well-formedness
        ET.fromstring(doc_xml.encode('utf-8'))

        # Headers
        hdr_num_xml = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            '<w:p><w:pPr><w:jc w:val="right"/><w:ind w:firstLine="0"/>'
            '<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>'
            '<w:suppressAutoHyphens/></w:pPr>'
            '<w:r><w:fldChar w:fldCharType="begin"/></w:r>'
            '<w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>'
            '<w:r><w:fldChar w:fldCharType="separate"/></w:r>'
            '<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>'
            '<w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t>1</w:t></w:r>'
            '<w:r><w:fldChar w:fldCharType="end"/></w:r>'
            '</w:p></w:hdr>'
        )
        hdr_empty_xml = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            '<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p></w:hdr>'
        )

        styles_xml = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            '<w:docDefaults><w:rPrDefault><w:rPr>'
            '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>'
            '<w:sz w:val="28"/><w:szCs w:val="28"/>'
            '<w:lang w:val="ru-RU"/>'
            '</w:rPr></w:rPrDefault>'
            '<w:pPrDefault><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault>'
            '</w:docDefaults>'
            '<w:style w:type="paragraph" w:default="1" w:styleId="Normal">'
            '<w:name w:val="Normal"/></w:style>'
            '</w:styles>'
        )

        settings_xml = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            '<w:autoHyphenation/>'
            '<w:hyphenationZone w:val="360"/>'
            '<w:consecutiveHyphenLimit w:val="3"/>'
            '<w:updateFields w:val="true"/>'
            '<w:defaultTabStop w:val="709"/>'
            '</w:settings>'
        )

        rels_entries = [
            '<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>',
            '<Relationship Id="rIdSettings" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>',
            '<Relationship Id="rIdHdrNum" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>',
            '<Relationship Id="rIdHdrEmpty" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header2.xml"/>',
        ]
        for rid, zip_name, _ in self.media:
            rels_entries.append(
                f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="{zip_name}"/>'
            )

        doc_rels_xml = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            f'{"".join(rels_entries)}</Relationships>'
        )

        root_rels_xml = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
            '</Relationships>'
        )

        content_types_xml = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            '<Default Extension="xml" ContentType="application/xml"/>'
            '<Default Extension="png" ContentType="image/png"/>'
            '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
            '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
            '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>'
            '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>'
            '<Override PartName="/word/header2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>'
            '</Types>'
        )

        # Проверяем все XML-файлы
        for label, x in [
            ('document.xml', doc_xml),
            ('header1.xml', hdr_num_xml),
            ('header2.xml', hdr_empty_xml),
            ('styles.xml', styles_xml),
            ('settings.xml', settings_xml),
            ('document.xml.rels', doc_rels_xml),
            ('.rels', root_rels_xml),
            ('[Content_Types].xml', content_types_xml),
        ]:
            ET.fromstring(x.encode('utf-8'))

        # Пишем .docx
        with zipfile.ZipFile(OUT_DOCX, 'w', zipfile.ZIP_DEFLATED) as zf:
            zf.writestr('[Content_Types].xml', content_types_xml.encode('utf-8'))
            zf.writestr('_rels/.rels', root_rels_xml.encode('utf-8'))
            zf.writestr('word/document.xml', doc_xml.encode('utf-8'))
            zf.writestr('word/styles.xml', styles_xml.encode('utf-8'))
            zf.writestr('word/settings.xml', settings_xml.encode('utf-8'))
            zf.writestr('word/header1.xml', hdr_num_xml.encode('utf-8'))
            zf.writestr('word/header2.xml', hdr_empty_xml.encode('utf-8'))
            zf.writestr('word/_rels/document.xml.rels', doc_rels_xml.encode('utf-8'))
            for _, zip_name, abs_path in self.media:
                zf.write(abs_path, f'word/{zip_name}')

        # Пишем .md
        md_content = '\n'.join(self.md_lines)
        md_content = md_content.replace('__REF_STATS__', ref_stats)
        md_content = no_yo(md_content)
        with open(OUT_MD, 'w', encoding='utf-8') as f:
            f.write(md_content)

        return ref_stats


def build_document():
    d = DocumentBuilder()

    # =========================================================================
    # ТИТУЛЬНЫЙ ЛИСТ (страница 1) + пустая страница 2 для задания
    # =========================================================================
    d.start_section(hide_first_page_num=True)
    d.add_p('МИНИСТЕРСТВО ОБРАЗОВАНИЯ РЕСПУБЛИКИ БЕЛАРУСЬ', indent=False, align='center', suppress_hyphens=True, after_pt=12)
    d.add_p('Учреждение образования «БЕЛОРУССКИЙ', indent=False, align='center', suppress_hyphens=True)
    d.add_p('ГОСУДАРСТВЕННЫЙ ТЕХНОЛОГИЧЕСКИЙ УНИВЕРСИТЕТ»', indent=False, align='center', suppress_hyphens=True, after_pt=36)
    d.add_p('Факультет: Информационных технологий', indent=False, align='left', suppress_hyphens=True, after_pt=6)
    d.add_p('Кафедра: Программной инженерии', indent=False, align='left', suppress_hyphens=True, after_pt=6)
    d.add_p(
        'Специальность: 6-05-0612-01 Программная инженерия (профилизация Программное обеспечение информационных технологий)',
        indent=False,
        align='left',
        suppress_hyphens=True,
        after_pt=60,
    )
    d.add_p('ПОЯСНИТЕЛЬНАЯ ЗАПИСКА', indent=False, align='center', bold=True, suppress_hyphens=True, after_pt=6)
    d.add_p('к курсовому проекту на тему:', indent=False, align='center', suppress_hyphens=True, after_pt=12)
    d.add_p(
        'Веб-приложение для изучения иностранных слов и грамматики «LexiForge»',
        indent=False,
        align='center',
        bold=True,
        suppress_hyphens=True,
        after_pt=72,
    )
    d.add_p(
        'Выполнил студент ________________________ [Фамилия Имя Отчество]',
        indent=False,
        align='left',
        suppress_hyphens=True,
        after_pt=18,
    )
    d.add_p(
        'Руководитель работы _____________________ [уч. степень, звание, должность, ФИО]',
        indent=False,
        align='left',
        suppress_hyphens=True,
        after_pt=18,
    )
    d.add_p(
        'Зав. кафедрой ___________________________ к.т.н., доц. Смелов В.В.',
        indent=False,
        align='left',
        suppress_hyphens=True,
        after_pt=60,
    )
    d.add_p(
        'Курсовой проект защищен с оценкой _________________________________',
        indent=False,
        align='left',
        suppress_hyphens=True,
        after_pt=96,
    )
    d.add_p('Минск 2026', indent=False, align='center', suppress_hyphens=True)

    # Пустая страница 2 (для листа задания, печатаемого отдельно)
    d.add_page_break()
    d.add_p(' ', indent=False, align='center', suppress_hyphens=True)

    # =========================================================================
    # ОГЛАВЛЕНИЕ (страница 3)
    # =========================================================================
    d.start_section(hide_first_page_num=True)
    toc_sec_idx = len(d.sections) - 1
    d.add_heading('Оглавление', level=1, centered=True, add_to_toc=False, new_section=False)
    d._add_xml('TOC_PLACEHOLDER', 'TOC_SLOT')
    d.md_lines.append('*(Оглавление формируется автоматически в Microsoft Word по полям PAGEREF.)*\n')

    # =========================================================================
    # РЕФЕРАТ (рус. и англ. языки)
    # =========================================================================
    d.start_section(hide_first_page_num=True)
    d.add_heading('Реферат', level=1, centered=True, bm_name='sec_ref', est_page=4, new_section=False)
    ref_stats_p = (
        '<w:p><w:pPr><w:jc w:val="both"/><w:ind w:firstLine="0"/>'
        '<w:spacing w:before="0" w:after="120" w:line="240" w:lineRule="auto"/></w:pPr>'
        '<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>'
        '<w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr>'
        '<w:t xml:space="preserve">__REF_STATS__</w:t></w:r></w:p>'
    )
    d._add_xml(ref_stats_p, 'REF_STATS_SLOT')
    d.md_lines.append('__REF_STATS__\n')
    d.add_p(
        'ВЕБ-ПРИЛОЖЕНИЕ, ИЗУЧЕНИЕ ЯЗЫКОВ, ИНТЕРВАЛЬНОЕ ПОВТОРЕНИЕ, АЛГОРИТМ SM-2, ТРЕНАЖЕР СЛОВАРЯ, '
        'ВСТРОЕННАЯ СУБД SQLITE, ПРОТОКОЛ WEBSOCKET, ИСКУССТВЕННЫЙ ИНТЕЛЛЕКТ, REST API, REACT, NODE.JS',
        indent=False,
        align='left',
        suppress_hyphens=True,
        after_pt=6,
    )
    d.add_p(
        'Объект разработки – клиент-серверное веб-приложение «LexiForge» для самостоятельного и '
        'совместного изучения иностранных слов и грамматических конструкций.',
        indent=False,
    )
    d.add_p(
        'Цель курсового проектирования – создание полнофункциональной программной системы с '
        'адаптивным интервальным повторением, интерактивными игровыми режимами, дуэлями в реальном '
        'времени, интеграцией языковой модели и разграничением прав доступа для трех ролей пользователей.',
        indent=False,
    )
    d.add_p(
        'В ходе работы выполнен анализ аналогов, спроектирована реляционная схема базы данных из '
        'шести таблиц и четырех индексов, реализованы серверный REST API на 42 маршрута, защищенный '
        'WebSocket-сервер дуэлей и адаптивный клиентский интерфейс. Подготовлен полный учебный каталог '
        'английского языка на 1 600 карточек (уровни A1–C1, 18 тематических категорий). Проведены '
        'функциональное, модульное, интеграционное и нагрузочное тестирования.',
        indent=False,
    )
    d.add_p(
        'Abstract. The explanatory note presents the design, implementation, and testing of the LexiForge '
        'client-server web application for foreign vocabulary and grammar acquisition. Built with Node.js '
        '22.24.0, Express 4.21.2, React 19.0.1, TypeScript, SQLite (node:sqlite), WebSocket (ws), and the '
        'Google Gemini API, the system implements the SM-2 spaced repetition algorithm, six interactive '
        'practice modes, server-authoritative real-time multiplayer duels, RFC-4180 CSV/TSV/JSON import '
        'and export, and role-based administration across 42 REST endpoints and one WebSocket channel. '
        'The verified English catalog contains 1,600 entries covering CEFR levels A1–C1 across 18 topics.',
        indent=False,
        before_pt=12,
    )

    # =========================================================================
    # ВВЕДЕНИЕ
    # =========================================================================
    d.add_heading('Введение', level=1, centered=True, bm_name='sec_intro', est_page=5, new_section=True)
    d.add_p(
        'Освоение иностранного языка требует регулярного повторения лексики, отработки грамматических '
        'моделей в контексте и поддержания устойчивой мотивации к самостоятельной работе. Традиционные '
        'бумажные словари и разрозненные электронные таблицы не позволяют автоматически рассчитывать '
        'оптимальные моменты повторения, проверять орфографию ответов с учетом опечаток и отслеживать '
        'динамику прогресса по уровням владения языком.'
    )
    d.add_p(
        'В условиях высокой информационной нагрузки особую значимость приобретают веб-приложения, '
        'объединяющие структурированный учебный каталог, алгоритм интервального повторения, '
        'разнообразные игровые тренажеры и инструменты объяснения сложных правил. Использование '
        'современных браузерных технологий обеспечивает доступность такого инструмента с любого '
        'устройства без установки дополнительного программного обеспечения.'
    )
    d.add_p(
        'Целью данного курсового проектирования является разработка полноценного клиент-серверного '
        'веб-приложения «LexiForge», обеспечивающего эффективное изучение иностранных слов и '
        'грамматических конструкций с применением алгоритма SM-2, интерактивных упражнений, '
        'совместных дуэлей в реальном времени и ИИ-помощника.'
    )
    d.add_p('Для достижения поставленной цели необходимо решить следующие задачи:')
    d.add_list_item('выполнить постановку задачи и провести сравнительный обзор аналогичных решений;')
    d.add_list_item('спроектировать функциональность, логическую схему базы данных и архитектуру веб-приложения;')
    d.add_list_item('реализовать серверную и клиентскую части, интеграцию с внешним ИИ-сервисом и контейнеризацию;')
    d.add_list_item('провести функциональное, автоматизированное, интеграционное и нагрузочное тестирование системы;')
    d.add_list_item('разработать руководство пользователя с иллюстрациями основных сценариев работы.')
    d.add_p(
        'Целевой аудиторией разрабатываемой системы являются русскоязычные пользователи, изучающие '
        'иностранные языки (преимущественно английский язык уровней A1–C1), а также администраторы '
        'платформы, отвечающие за пополнение общего каталога карточек и модерацию учетных записей. '
        'Помимо готового английского каталога предусмотрена поддержка немецкого, испанского, '
        'французского и японского языков в режиме самостоятельного наполнения пользователем.'
    )
    d.add_p(
        'Программной платформой серверной части выбрана среда выполнения Node.js v22.24.0 [1] с '
        'пакетным менеджером npm 10.9.9 [2]. Такой выбор обусловлен поддержкой асинхронной '
        'событийно-ориентированной модели ввода-вывода, встроенным модулем работы с базой данных '
        'SQLite и единым языком TypeScript на стороне клиента и сервера.'
    )

    # =========================================================================
    # РАЗДЕЛ 1. ПОСТАНОВКА ЗАДАЧИ И ОБЗОР АНАЛОГИЧНЫХ РЕШЕНИЙ
    # =========================================================================
    d.add_heading('1 Постановка задачи и обзор аналогичных решений', level=1, bm_name='sec_1', est_page=6, new_section=True)
    d.add_heading('1.1 Постановка задачи', level=2, bm_name='sec_1_1', est_page=6, before_pt=6)
    d.add_p(
        'Основной задачей курсового проектирования является разработка веб-приложения «LexiForge» '
        'для системного изучения иностранных слов и грамматических конструкций. Приложение должно '
        'предоставлять каждому пользователю личный словарь, синхронизированный с серверной базой '
        'данных, и обеспечивать быстрый старт обучения за счет предварительно подготовленного '
        'кураторского каталога английского языка.'
    )
    d.add_p(
        'Система должна поддерживать три роли пользователей: гость, пользователь и администратор. '
        'Зарегистрированные пользователи получают возможность добавлять слова вручную, пакетно '
        'импортировать списки карточек из файлов форматов CSV, TSV и JSON, экспортировать собственный '
        'словарь, тренировать материал в шести режимах упражнений с пересчетом интервалов по алгоритму '
        'SM-2, общаться с контекстным ИИ-помощником, добавлять друзей и соревноваться с ними в '
        'онлайн-дуэлях по протоколу WebSocket.'
    )
    d.add_p(
        'Администратор системы должен располагать панелью управления для контроля учетных записей '
        '(изменение роли, блокировка, разблокировка, удаление), мониторинга сводной статистики '
        'активности, а также редактирования и массового импорта карточек общего каталога. Для '
        'воспроизводимого развертывания проект должен поставляться с конфигурацией Docker и Docker Compose.'
    )

    d.add_heading('1.2 Обзор аналогичных решений', level=2, bm_name='sec_1_2', est_page=7)
    d.add_heading('1.2.1 Приложение «Anki»', level=3, bm_name='sec_1_2_1', est_page=7, before_pt=6)
    d.add_p(
        'Одним из наиболее известных инструментов для интервального запоминания лексики является '
        'система «Anki» [3]. Она базируется на семействе алгоритмов SuperMemo и позволяет создавать '
        'колоды карточек с произвольной разметкой, изображениями и аудиофайлами, синхронизируя '
        'прогресс между настольной, мобильной и веб-версией.'
    )
    d.add_p('К основным преимуществам системы «Anki» относятся:')
    d.add_list_item('проверенный алгоритм интервального повторения с гибкой настройкой интервалов;')
    d.add_list_item('поддержка локальной работы без постоянного подключения к сети;')
    d.add_list_item('богатая экосистема пользовательских колод и плагинов.')
    d.add_p('Вместе с тем данное решение имеет ряд недостатков:')
    d.add_list_item('устаревший и сложный для новичков интерфейс настройки шаблонов карточек;')
    d.add_list_item('отсутствие встроенного ИИ-помощника для объяснения грамматики и генерации примеров;')
    d.add_list_item('отсутствие многопользовательских дуэлей и игровых режимов вроде конструктора фраз.')
    d.add_p(
        'Таким образом, «Anki» хорошо подходит опытным пользователям для пассивного заучивания, но '
        'требует значительных трудозатрат на подготовку качественных карточек и не поддерживает '
        'совместные игровые тренировки.'
    )

    d.add_heading('1.2.2 Приложение «Quizlet»', level=3, bm_name='sec_1_2_2', est_page=7, before_pt=6)
    d.add_p(
        'Вторым популярным аналогом выступает веб-платформа «Quizlet» [4], ориентированная на '
        'обучение по флеш-карточкам, тестам и игровому сопоставлению терминов. Сервис предоставляет '
        'простой веб-интерфейс и позволяет быстро делиться учебными модулями по ссылке.'
    )
    d.add_p('К преимуществам «Quizlet» относятся:')
    d.add_list_item('современный и понятный интерфейс, не требующий предварительного обучения;')
    d.add_list_item('несколько режимов закрепления материала, включая тесты и сопоставление пар;')
    d.add_list_item('удобный поиск готовых пользовательских наборов карточек.')
    d.add_p('К существенным недостаткам относятся:')
    d.add_list_item('вынос части ключевых режимов заучивания и интервального повторения в платную подписку;')
    d.add_list_item('неравномерное качество пользовательских модулей без централизованной валидации уровней CEFR;')
    d.add_list_item('отсутствие полноценного серверного API и открытой возможности собственного развертывания.')
    d.add_p(
        'Таким образом, «Quizlet» обеспечивает удобный старт для школьного и студенческого '
        'заучивания карточек, однако ограничивает бесплатный доступ к интервальному повторению '
        'и не поддерживает собственное серверное развертывание.'
    )

    d.add_heading('1.2.3 Приложение «Lingualeo»', level=3, bm_name='sec_1_2_3', est_page=8, before_pt=6)
    d.add_p(
        'Третьим аналогом является русскоязычная образовательная платформа «Lingualeo» [5], '
        'ориентированная на изучение английского языка с элементами геймификации и набором '
        'коротких тренировок словарного запаса.'
    )
    d.add_p('К преимуществам «Lingualeo» относятся развитая система наград и опыта, встроенное озвучивание '
            'слов и адаптация интерфейса под русскоязычную аудиторию. Недостатками выступают жесткая '
            'привязка к проприетарной подписке, ограничения на объем бесплатного словаря, отсутствие '
            'открытого пакетного импорта в формате RFC-4180 CSV/TSV и невозможность развертывания '
            'собственного экземпляра системы. Итоговое сравнение представлено в таблице 1.1.')

    d.add_table(
        'Таблица 1.1 – Сравнительный анализ аналогов и веб-приложения LexiForge',
        ['Критерий сравнения', 'Anki', 'Quizlet', 'Lingualeo', 'LexiForge'],
        [
            ['Алгоритм интервального повторения SM-2', 'Есть', 'Ограничен', 'Частично', 'Есть'],
            ['Готовый каталог EN с уровнями A1–C1', 'Нет', 'Непроверенный', 'Частично', '1 600 карточек'],
            ['Контекстный ИИ-помощник и автозаполнение', 'Плагин', 'Платный', 'Ограничен', 'Есть'],
            ['Игровые режимы (6 видов, включая Cloze)', 'Нет', 'Частично', 'Есть', '6 режимов'],
            ['Онлайн-дуэли по WebSocket в реальном времени', 'Нет', 'Частично', 'Нет', 'Есть'],
            ['Пакетный импорт/экспорт CSV, TSV, JSON', 'Частично', 'Ограничен', 'Нет', 'RFC-4180'],
            ['Поддержка японской сегментации без пробелов', 'Нет', 'Нет', 'Нет', 'Intl.Segmenter'],
            ['Самостоятельное развертывание в Docker', 'Нет', 'Нет', 'Нет', 'Есть'],
        ],
        [6.1, 2.3, 2.6, 2.6, 2.9],
        font_pt=11,
        align_cols=['left', 'center', 'center', 'center', 'center'],
    )
    d.add_p(
        'Как видно из таблицы 1.1, разрабатываемое приложение «LexiForge» объединяет преимущества '
        'рассмотренных систем и устраняет их ключевые ограничения: обеспечивает бесплатный доступ к '
        'алгоритму SM-2, включает выверенный каталог английского языка, поддерживает дуэли в реальном '
        'времени, интеграцию с ИИ-моделью и воспроизводимое развертывание в контейнере Docker.'
    )

    d.add_heading('1.3 Выводы по разделу', level=2, bm_name='sec_1_3', est_page=9)
    d.add_p(
        'В результате анализа предметной области и обзора трех популярных аналогов (Anki, Quizlet, '
        'Lingualeo) сформулированы функциональные и технические требования к веб-приложению «LexiForge». '
        'Система должна обслуживать три роли пользователей (гость, пользователь и администратор), '
        'обеспечивать хранение личных словарей и кураторского каталога в реляционной базе данных, '
        'реализовывать шесть режимов тренировок с алгоритмом SM-2, поддерживать ИИ-помощника, '
        'социальный модуль друзей и совместные дуэли по WebSocket.'
    )
    d.add_p(
        'Особым преимуществом проектируемого решения является полная прозрачность архитектуры и '
        'возможность автономного запуска через Docker Compose без привязки к платным сторонним '
        'образовательным подпискам.'
    )

    # =========================================================================
    # РАЗДЕЛ 2. ПРОЕКТИРОВАНИЕ WEB-ПРИЛОЖЕНИЯ
    # =========================================================================
    d.add_heading('2 Проектирование web-приложения', level=1, bm_name='sec_2', est_page=10, new_section=True)
    d.add_heading('2.1 Функциональность web-приложения', level=2, bm_name='sec_2_1', est_page=10, before_pt=6)
    d.add_p(
        'Функциональные возможности веб-приложения «LexiForge» отражены на диаграмме вариантов '
        'использования, приведенной на рисунке А.1 приложения А. В системе предусмотрены три роли '
        'пользователей: «Гость», «Пользователь» и «Администратор». Их описание сведено в таблицу 2.1.'
    )
    d.add_table(
        'Таблица 2.1 – Описание ролей пользователей',
        ['Роль', 'Описание полномочий'],
        [
            ['Гость', 'Неаутентифицированный посетитель. Может просматривать справочник языков, регистрироваться, входить в систему и запускать мастер первичного создания администратора при пустой базе данных.'],
            ['Пользователь', 'Аутентифицированный участник с ролью user. Имеет доступ к личному словарю, общему каталогу, импорту и экспорту карточек, шести режимам тренировок, статистике, ИИ-помощнику, списку друзей и дуэлям по WebSocket.'],
            ['Администратор', 'Аутентифицированный участник с ролью admin. Обладает всеми возможностями пользователя, а также доступом к панели администрирования: управление пользователями, просмотр статистики и редактирование кураторского каталога.'],
        ],
        [3.6, 12.9],
    )
    d.add_p('Перечень функций, доступных неаутентифицированному гостю, приведен в таблице 2.2.')
    d.add_table(
        'Таблица 2.2 – Функционал гостя',
        ['Номер', 'Название функции', 'Краткое описание'],
        [
            ['1', 'Проверка доступности сервера', 'Получение состояния сервера через GET /api/health.'],
            ['2', 'Просмотр списка языков', 'Ознакомление с пятью поддерживаемыми языками и статусом каталога.'],
            ['3', 'Первичная настройка администратора', 'Однократное создание первого администратора при отсутствии admin-аккаунтов.'],
            ['4', 'Регистрация учетной записи', 'Создание нового аккаунта с валидацией email, имени пользователя и пароля.'],
            ['5', 'Аутентификация пользователя', 'Вход по логину или email с выдачей HttpOnly cookie и токена в памяти.'],
        ],
        [1.5, 5.8, 9.2],
        align_cols=['center', 'left', 'left'],
    )
    d.add_p('Основной набор пользовательских функций представлен в таблице 2.3.')
    d.add_table(
        'Таблица 2.3 – Функционал пользователя',
        ['Номер', 'Название функции', 'Краткое описание'],
        [
            ['6', 'Управление профилем и паролем', 'Редактирование имени, биографии, дневной цели XP, родного языка и смена пароля.'],
            ['7', 'Выбор изучаемого языка', 'Переключение активного языка (en, de, es, fr, ja) с сохранением в БД.'],
            ['8', 'Просмотр общего каталога', 'Фильтрация карточек английского каталога по уровню CEFR, теме, типу и поиску.'],
            ['9', 'Работа с личным словарем', 'Просмотр, добавление вручную, редактирование и удаление карточек.'],
            ['10', 'Добавление карточек из каталога', 'Одиночное и пакетное копирование выбранных записей в личный словарь.'],
            ['11', 'Импорт и экспорт словаря', 'Пакетный импорт CSV/TSV/JSON и экспорт личного словаря в CSV с UTF-8 BOM.'],
            ['12', 'Автозаполнение карточки через ИИ', 'Генерация перевода, транскрипции, примера и заметки по слову.'],
            ['13', 'Тренировки в шести режимах', 'Карточки, квиз, ввод с Левенштейном, конструктор фраз, пары и Cloze.'],
            ['14', 'Просмотр личной статистики', 'Уровень XP, серия дней, точность, освоенные карточки и история сессий.'],
            ['15', 'Диалог с ИИ-помощником', 'Контекстный чат в режимах study и review с сохранением и очисткой истории.'],
            ['16', 'Управление друзьями', 'Поиск пользователей, отправка, принятие, отклонение заявок и удаление из друзей.'],
            ['17', 'Онлайн-дуэли по WebSocket', 'Создание комнат, вход, приглашение друзей, игра на скорость и реванш.'],
        ],
        [1.5, 5.8, 9.2],
        align_cols=['center', 'left', 'left'],
    )
    d.add_p('Функционал администратора платформы приведен в таблице 2.4.')
    d.add_table(
        'Таблица 2.4 – Функционал администратора',
        ['Номер', 'Название функции', 'Краткое описание'],
        [
            ['18', 'Сводная панель статистики', 'Просмотр числа пользователей, карточек каталога, сессий и списка аккаунтов.'],
            ['19', 'Просмотр карточки пользователя', 'Детальные сведения об активности, прогрессе и словаре выбранного участника.'],
            ['20', 'Управление ролями и блокировка', 'Назначение роли user или admin, блокировка, разблокировка и удаление аккаунта.'],
            ['21', 'Управление общим каталогом', 'Добавление, редактирование, удаление и пакетный CSV/TSV/JSON импорт карточек.'],
        ],
        [1.5, 5.8, 9.2],
        align_cols=['center', 'left', 'left'],
    )
    d.add_p(
        'Таким образом, функциональная модель системы охватывает 21 укрупненную функцию, распределенную '
        'между тремя ролями, причем каждый защищенный сценарий дополнительно контролируется серверными '
        'промежуточными обработчиками аутентификации и авторизации.'
    )

    d.add_heading('2.2 Логическая схема базы данных', level=2, bm_name='sec_2_2', est_page=12)
    d.add_p(
        'Для хранения данных приложения спроектирована реляционная схема, включающая шесть таблиц и '
        'четыре индекса. Логическая ER-диаграмма приведена на рисунке Б.1 приложения Б. Перечень '
        'таблиц и их назначение представлены в таблице 2.5.'
    )
    d.add_table(
        'Таблица 2.5 – Состав таблиц базы данных SQLite',
        ['Название таблицы', 'Назначение в системе'],
        [
            ['users', 'Хранит учетные записи пользователей, хеши паролей scrypt, роли, языки, опыт XP и серию дней.'],
            ['curated_catalog', 'Содержит общий кураторский каталог карточек (1 600 записей EN уровней A1–C1 по 18 темам).'],
            ['dictionary_entries', 'Хранит личные словари пользователей и параметры интервального повторения SM-2.'],
            ['exercise_sessions', 'Фиксирует результаты завершенных тренировок и дуэлей (режим, точность, XP, дата).'],
            ['ai_messages', 'Сохраняет историю переписки пользователей с ИИ-помощником по языкам и режимам.'],
            ['friendships', 'Хранит заявки и подтвержденные дружеские связи между пользователями.'],
        ],
        [4.2, 12.3],
    )
    d.add_p('Структура атрибутов таблицы users приведена в таблице 2.6.')
    d.add_table(
        'Таблица 2.6 – Описание таблицы users',
        ['Атрибут', 'Тип данных', 'Описание и ограничения'],
        [
            ['id', 'INTEGER', 'Первичный ключ (PRIMARY KEY AUTOINCREMENT).'],
            ['username', 'TEXT', 'Уникальный логин пользователя (NOT NULL UNIQUE).'],
            ['email', 'TEXT', 'Уникальный адрес электронной почты (NOT NULL UNIQUE).'],
            ['password_hash', 'TEXT', 'Соль и хеш пароля алгоритма scrypt (salt:derivedKeyHex).'],
            ['display_name', 'TEXT', 'Отображаемое имя участника.'],
            ['role', 'TEXT', 'Роль: user или admin (CHECK IN).'],
            ['target_language', 'TEXT', 'Активный изучаемый язык, по умолчанию en.'],
            ['native_language', 'TEXT', 'Родной язык интерфейса и переводов, по умолчанию Русский.'],
            ['bio', 'TEXT', 'Краткое описание профиля.'],
            ['daily_goal', 'INTEGER', 'Дневная цель опыта XP, по умолчанию 60.'],
            ['xp', 'INTEGER', 'Суммарный накопленный опыт XP.'],
            ['streak_days', 'INTEGER', 'Текущая серия дней с активностью.'],
            ['is_blocked', 'INTEGER', 'Признак блокировки учетной записи (0 или 1).'],
            ['created_at / last_active_at', 'TEXT', 'Временные метки ISO 8601 создания и последней активности.'],
        ],
        [4.4, 2.5, 9.6],
    )
    d.add_p('Описание атрибутов таблицы curated_catalog представлено в таблице 2.7.')
    d.add_table(
        'Таблица 2.7 – Описание таблицы curated_catalog',
        ['Атрибут', 'Тип данных', 'Описание и ограничения'],
        [
            ['id', 'INTEGER', 'Первичный ключ (PRIMARY KEY AUTOINCREMENT).'],
            ['language', 'TEXT', 'Код языка (например, en).'],
            ['kind', 'TEXT', 'Тип карточки: word или grammar (CHECK IN).'],
            ['level', 'TEXT', 'Уровень сложности по шкале CEFR (A1, A2, B1, B2, C1).'],
            ['topic', 'TEXT', 'Тематическая категория (18 категорий в каталоге EN).'],
            ['term', 'TEXT', 'Иностранное слово, фраза или грамматическая конструкция.'],
            ['translation', 'TEXT', 'Перевод на русский язык.'],
            ['transcription', 'TEXT', 'Фонетическая транскрипция.'],
            ['example_sentence', 'TEXT', 'Контекстный пример употребления.'],
            ['grammar_note', 'TEXT', 'Пояснение или грамматическое правило.'],
        ],
        [4.2, 2.5, 9.8],
    )
    d.add_p('Описание атрибутов таблицы dictionary_entries представлено в таблице 2.8.')
    d.add_table(
        'Таблица 2.8 – Описание таблицы dictionary_entries',
        ['Атрибут', 'Тип данных', 'Описание и ограничения'],
        [
            ['id', 'INTEGER', 'Первичный ключ (PRIMARY KEY AUTOINCREMENT).'],
            ['user_id', 'INTEGER', 'Внешний ключ на users(id) с каскадным удалением.'],
            ['language', 'TEXT', 'Код изучаемого языка.'],
            ['kind', 'TEXT', 'Тип записи: word или grammar (CHECK IN).'],
            ['term / translation', 'TEXT', 'Изучаемое выражение и его перевод.'],
            ['transcription', 'TEXT', 'Фонетическая транскрипция.'],
            ['example_sentence / grammar_note', 'TEXT', 'Пример использования и пояснение.'],
            ['mastery_level', 'INTEGER', 'Уровень усвоения карточки от 0 до 5.'],
            ['repetitions', 'INTEGER', 'Число успешных повторений подряд по SM-2.'],
            ['interval_days', 'INTEGER', 'Интервал до следующего повторения в днях.'],
            ['ease_factor', 'REAL', 'Коэффициент легкости запоминания, по умолчанию 2,5.'],
            ['next_review_at / created_at', 'TEXT', 'Дата следующего показа и дата создания (ISO 8601).'],
        ],
        [4.6, 2.4, 9.5],
    )
    d.add_p('Описание таблиц exercise_sessions, ai_messages и friendships сведено в таблицу 2.9.')
    d.add_table(
        'Таблица 2.9 – Описание таблиц exercise_sessions, ai_messages и friendships',
        ['Таблица', 'Ключевые атрибуты и типы', 'Ограничения и связи'],
        [
            ['exercise_sessions', 'id (INT), user_id (INT), language (TEXT), mode (TEXT), total_items (INT), correct_items (INT), accuracy (INT), xp_earned (INT), created_at (TEXT)', 'FK user_id -> users(id) ON DELETE CASCADE.'],
            ['ai_messages', 'id (INT), user_id (INT), preset (TEXT), language (TEXT), sender (TEXT), content (TEXT), created_at (TEXT)', 'CHECK preset IN (study, review); sender IN (user, assistant); FK user_id.'],
            ['friendships', 'id (INT), requester_id (INT), addressee_id (INT), status (TEXT), created_at (TEXT)', 'UNIQUE(requester_id, addressee_id); CHECK status IN (pending, accepted, declined); два FK на users(id).'],
        ],
        [3.6, 7.6, 5.3],
        font_pt=11,
    )
    d.add_p('Связи между таблицами базы данных перечислены в таблице 2.10.')
    d.add_table(
        'Таблица 2.10 – Связи между таблицами базы данных',
        ['Родительская таблица', 'Дочерняя таблица', 'Тип связи', 'Поведение при удалении'],
        [
            ['users', 'dictionary_entries', 'Один ко многим', 'ON DELETE CASCADE'],
            ['users', 'exercise_sessions', 'Один ко многим', 'ON DELETE CASCADE'],
            ['users', 'ai_messages', 'Один ко многим', 'ON DELETE CASCADE'],
            ['users', 'friendships (requester_id)', 'Один ко многим', 'ON DELETE CASCADE'],
            ['users', 'friendships (addressee_id)', 'Один ко многим', 'ON DELETE CASCADE'],
        ],
        [4.5, 4.6, 3.4, 4.0],
    )
    d.add_p(
        'Для ускорения выборок созданы четыре индекса: idx_catalog_lang_term, '
        'idx_catalog_lang_level_topic, idx_dict_user_lang и idx_sessions_user_date. Таблица '
        'curated_catalog намеренно не связана жестким внешним ключом с dictionary_entries, чтобы '
        'пользовательские карточки сохраняли пользовательские правки и историю повторений SM-2 даже '
        'при последующем редактировании или удалении записи администратором в общем каталоге.'
    )

    d.add_heading('2.3 Архитектура web-приложения', level=2, bm_name='sec_2_3', est_page=15)
    d.add_p(
        'Диаграмма архитектуры и развертывания веб-приложения представлена на рисунке В.1 приложения В. '
        'Система построена по клиент-серверной архитектуре: один контейнер Node.js 22 Alpine обслуживает '
        'собранное клиентское SPA-приложение, REST API, WebSocket-сервер реального времени и встроенную '
        'базу данных SQLite. Назначение ключевых компонентов приведено в таблице 2.11.'
    )
    d.add_table(
        'Таблица 2.11 – Основные компоненты архитектуры системы',
        ['Компонент', 'Назначение'],
        [
            ['Веб-браузер клиента', 'Исполняет React 19 SPA, отправляет запросы REST API, поддерживает WebSocket-соединение и озвучивает слова через Web Speech API.'],
            ['HTTP / WebSocket сервер', 'Приложение Express 4.21.2 и сервер ws 8.23.3 на порту 3000. Раздает статическую сборку Vite, обрабатывает 42 REST-маршрута и дуэли /ws/collab.'],
            ['Слой сервисов и DAL', 'Бизнес-логика аутентификации, словаря, упражнений, друзей, администрирования и репозитории с параметризованными SQL-запросами.'],
            ['База данных SQLite', 'Встроенный модуль node:sqlite в режиме WAL с контролем внешних ключей PRAGMA foreign_keys = ON.'],
            ['Google Gemini API', 'Внешний ИИ-сервис, вызываемый исключительно со стороны сервера через SDK @google/genai для чата и автозаполнения карточек.'],
        ],
        [4.8, 11.7],
    )
    d.add_p('Сетевые протоколы, задействованные во взаимодействии компонентов, описаны в таблице 2.12.')
    d.add_table(
        'Таблица 2.12 – Используемые сетевые протоколы',
        ['Протокол', 'Область применения'],
        [
            ['HTTP / HTTPS [6]', 'Обмен JSON-запросами между браузером и REST API, а также защищенное обращение сервера к Gemini API по TLS [7].'],
            ['WS / WSS [8]', 'Двусторонний обмен игровыми событиями в реальном времени по маршруту /ws/collab.'],
            ['TCP [9]', 'Базовый транспортный протокол, обеспечивающий надежную доставку пакетов для HTTP и WebSocket.'],
        ],
        [3.6, 12.9],
    )
    d.add_p(
        'Выбор единого процесса Node.js для раздачи статики, REST API и WebSocket упрощает локальный '
        'запуск и учебное развертывание в контейнере Docker, а для промышленной эксплуатации '
        'дополнительно рекомендована схема с обратным прокси-сервером Nginx и TLS-сертификатом, '
        'приведенная в разделе 3.10 и приложении И.'
    )

    d.add_heading('2.4 Выводы по разделу', level=2, bm_name='sec_2_4', est_page=16)
    d.add_p(
        'В ходе проектирования определены три роли пользователей (гость, пользователь и администратор) '
        'и формализована 21 функциональная группа. Спроектирована реляционная схема базы данных из '
        'шести таблиц и четырех индексов с каскадным удалением зависимых записей пользователя.'
    )
    d.add_p(
        'Сформирована модульная клиент-серверная архитектура из пяти основных компонентов, '
        'использующая протоколы HTTP/HTTPS, WS/WSS и TCP. Принятые проектные решения обеспечивают '
        'целостность данных, изоляцию секретных ключей ИИ-сервиса на сервере и простоту дальнейшего '
        'масштабирования системы.'
    )

    # =========================================================================
    # РАЗДЕЛ 3. РЕАЛИЗАЦИЯ WEB-ПРИЛОЖЕНИЯ
    # =========================================================================
    d.add_heading('3 Реализация web-приложения', level=1, bm_name='sec_3', est_page=17, new_section=True)
    d.add_heading('3.1 Программная платформа Node.js и Express', level=2, bm_name='sec_3_1', est_page=17, before_pt=6)
    d.add_p(
        'Серверная часть «LexiForge» реализована на платформе Node.js v22.24.0 [1] с использованием '
        'веб-фреймворка Express 4.21.2 [10] и строго типизированного кода TypeScript [11]. Точка входа '
        'server.ts инициализирует базу данных, подключает промежуточные обработчики разбора JSON, '
        'аутентификации по cookie или Bearer-токену, маршрутизатор API и WebSocket-сервер дуэлей.'
    )
    d.add_p(
        'В режиме разработки к серверу подключаются middleware сборщика Vite 8.3.0 [12], а в '
        'production-режиме сервер раздает оптимизированную сборку из каталога dist/ и возвращает '
        'index.html для клиентской навигации.'
    )

    d.add_heading('3.2 Встроенная СУБД SQLite', level=2, bm_name='sec_3_2', est_page=17)
    d.add_p(
        'В качестве системы управления базами данных использован встроенный в Node.js 22 модуль '
        'node:sqlite (класс DatabaseSync) [13]. Он устраняет необходимость запускать отдельный процесс '
        'СУБД при локальной разработке и позволяет хранить все данные в одном файле lexiforge.db. '
        'Для повышения конкурентности чтения и гарантии целостности при подключении активируются '
        'журналирование WAL и проверка внешних ключей. Полный SQL-скрипт создания схемы приведен в '
        'листинге Г.1 приложения Г.'
    )
    d.add_p(
        'В процессе инициализации выполняется идемпотентная миграция столбца topic для совместимости '
        'с ранее созданными файлами БД, а также наполнение полного каталога английского языка объемом '
        '1 600 карточек (1 500 слов и 100 грамматических конструкций по 320 записей на каждый уровень '
        'от A1 до C1 в 18 тематических категориях).'
    )

    d.add_heading('3.3 Слой доступа к данным (DAL) и безопасность паролей', level=2, bm_name='sec_3_3', est_page=18)
    d.add_p(
        'Для изоляции SQL-запросов от бизнес-логики выделен каталог server/dal/, содержащий пять '
        'репозиториев: userRepository.ts, dictionaryRepository.ts, statsRepository.ts, '
        'chatRepository.ts и socialRepository.ts. Все запросы используют параметризованные выражения '
        'prepare(...).run/get/all, что исключает SQL-инъекции.'
    )
    d.add_p(
        'Хеширование паролей реализовано асинхронно с помощью встроенного алгоритма crypto.scrypt и '
        'индивидуальной случайной соли размером 16 байт, чтобы не блокировать цикл событий Node.js. '
        'Проверка хеша выполняется функцией crypto.timingSafeEqual для защиты от атак по времени. '
        'Соответствующий фрагмент модуля server/dal/database.ts приведен в листинге 3.1.'
    )
    d.add_listing(
        'Листинг 3.1 – Асинхронное хеширование и проверка паролей в database.ts',
        read_file_lines('server/dal/database.ts', 19, 53),
    )
    d.add_p(
        'Данная реализация хранит пароль в формате salt:derivedKeyHex и гарантирует отсутствие '
        'зависимости от внешних нативных пакетов сборки, что ускоряет сборку образа Docker и '
        'повышает переносимость между операционными системами.'
    )

    d.add_heading('3.4 Программные библиотеки', level=2, bm_name='sec_3_4', est_page=19)
    d.add_p(
        'Перечень ключевых серверных и сборочных библиотек из файла package.json представлен в таблице 3.1.'
    )
    d.add_table(
        'Таблица 3.1 – Программные библиотеки серверной части и сборки',
        ['Пакет', 'Версия', 'Назначение'],
        [
            ['express', '4.21.2', 'Веб-фреймворк для REST API, middleware и раздачи статики.'],
            ['ws', '8.23.3', 'Сервер WebSocket для онлайн-дуэлей в реальном времени (/ws/collab).'],
            ['@google/genai', '2.4.0', 'Официальный SDK Gemini API для ИИ-помощника и автозаполнения.'],
            ['dotenv', '17.2.3', 'Загрузка переменных окружения из файла .env.'],
            ['esbuild', '0.25.0', 'Сборка серверного файла server.ts в ESM-бандл server.js.'],
            ['tsx', '4.21.0', 'Запуск TypeScript-сервера и тестов node:test без ручной компиляции.'],
            ['typescript', '7.0.2', 'Статическая проверка типов клиентского и серверного кода.'],
        ],
        [4.2, 2.1, 10.2],
    )
    d.add_p('Библиотеки клиентской части приведены в таблице 3.2.')
    d.add_table(
        'Таблица 3.2 – Программные библиотеки клиентской части',
        ['Пакет', 'Версия', 'Назначение'],
        [
            ['react', '19.0.1', 'Построение компонентного пользовательского интерфейса.'],
            ['react-dom', '19.0.1', 'Рендеринг дерева компонентов React в DOM браузера.'],
            ['vite', '8.3.0', 'Сервер разработки и оптимизированная сборка клиентского бандла.'],
            ['@vitejs/plugin-react', '6.1.1', 'Интеграция JSX/React в конвейер Vite.'],
            ['tailwindcss', '4.3.3', 'Утилитарный CSS-фреймворк для стилизации интерфейса.'],
            ['@tailwindcss/vite', '4.3.3', 'Плагин интеграции Tailwind CSS 4 с Vite.'],
            ['lucide-react', '0.546.0', 'Набор векторных пиктограмм интерфейса.'],
        ],
        [4.8, 2.1, 9.6],
    )
    d.add_p(
        'Выбранный стек характеризуется минимальным числом сторонних runtime-зависимостей: '
        'криптография, SQLite и модуль тестирования используются напрямую из стандартной библиотеки Node.js 22.'
    )

    d.add_heading('3.5 Сторонние сервисы', level=2, bm_name='sec_3_5', est_page=20)
    d.add_p(
        'Для реализации диалогового ИИ-помощника и автоматического заполнения карточек используется '
        'внешний сервис Google Gemini API [14] через библиотеку @google/genai. Ключ доступа '
        'GEMINI_API_KEY хранится исключительно в переменных окружения на сервере и не передается в '
        'браузер клиента. В случае отсутствия ключа сервер возвращает корректный HTTP-код 503 с '
        'понятным сообщением на русском языке, не нарушая работу остальных модулей приложения.'
    )
    d.add_p(
        'Озвучивание иностранных слов и примеров предложений выполняется средствами встроенного '
        'браузерного интерфейса Web Speech API (SpeechSynthesis) с выбором локали (en-US, de-DE, '
        'es-ES, fr-FR, ja-JP), что не требует дополнительных сетевых запросов к внешним серверам.'
    )

    d.add_heading('3.6 Структура серверной части и реестр API', level=2, bm_name='sec_3_6', est_page=21)
    d.add_p(
        'Серверный код организован по многослойному принципу. Назначение директорий серверной части '
        'приведено в таблице 3.3.'
    )
    d.add_table(
        'Таблица 3.3 – Структура директорий серверной части',
        ['Директория / файл', 'Назначение'],
        [
            ['server.ts', 'Точка входа: инициализация БД, подключение Express, Vite/статики и WebSocket.'],
            ['server/routes/', 'apiRouter.ts — маршрутизация всех 42 REST-эндпоинтов с проверкой прав.'],
            ['server/middleware/', 'authMiddleware.ts — разбор Bearer/cookie токена, CSRF-проверка и requireRole.'],
            ['server/services/', 'Бизнес-логика: authService, dictionaryService, exerciseService, socialService, adminService, aiTutorService и модульные тесты.'],
            ['server/dal/', 'Репозитории SQLite, database.ts и сид английского каталога на 1 600 записей.'],
            ['server/utils/', 'csvCatalog.ts — парсер и сериализатор RFC-4180 CSV/TSV и JSON.'],
            ['server/ws/', 'collabServer.ts — серверно-авторитативный WebSocket-сервер дуэлей.'],
        ],
        [4.2, 12.3],
    )
    d.add_p(
        'Полный реестр из 42 HTTP-эндпоинтов REST API приведен в таблице 3.4. Для всех маршрутов, '
        'кроме /api/health, /api/languages и открытых маршрутов аутентификации, требуется действующая '
        'сессия; маршруты группы /api/admin/* дополнительно защищены проверкой роли admin.'
    )
    d.add_table(
        'Таблица 3.4 – Полный реестр HTTP-эндпоинтов REST API (42 маршрута)',
        ['Метод', 'Маршрут (с префиксом /api)', 'Доступ', 'Назначение'],
        [
            ['GET', '/health', 'Гость', 'Проверка работоспособности сервера'],
            ['GET', '/languages', 'Гость', 'Справочник пяти языков и статус каталога'],
            ['GET', '/auth/bootstrap-status', 'Гость', 'Проверка необходимости настройки админа'],
            ['POST', '/auth/bootstrap-admin', 'Гость', 'Первичное создание администратора'],
            ['POST', '/auth/register', 'Гость', 'Регистрация нового пользователя'],
            ['POST', '/auth/login', 'Гость', 'Аутентификация и установка сессии'],
            ['POST', '/auth/logout', 'Гость', 'Выход и очистка cookie сессии'],
            ['GET', '/auth/me', 'User', 'Получение данных текущей сессии'],
            ['PATCH', '/profile', 'User', 'Обновление полей профиля'],
            ['PATCH', '/profile/password', 'User', 'Смена пароля с проверкой текущего'],
            ['PUT', '/language', 'User', 'Смена активного изучаемого языка'],
            ['GET', '/catalog', 'User', 'Загрузка и фильтрация общего каталога'],
            ['GET', '/dictionary', 'User', 'Получение личного словаря'],
            ['POST', '/dictionary', 'User', 'Добавление карточки вручную'],
            ['POST', '/dictionary/from-catalog', 'User', 'Копирование карточки из каталога'],
            ['POST', '/dictionary/from-catalog/batch', 'User', 'Пакетное копирование из каталога'],
            ['GET', '/dictionary/export', 'User', 'Экспорт словаря в CSV с UTF-8 BOM'],
            ['POST', '/dictionary/import', 'User', 'Пакетный импорт CSV/TSV/JSON'],
            ['POST', '/dictionary/lookup', 'User', 'ИИ-автозаполнение полей карточки'],
            ['PATCH', '/dictionary/:id', 'User', 'Редактирование карточки словаря'],
            ['DELETE', '/dictionary/:id', 'User', 'Удаление карточки из словаря'],
            ['GET', '/practice/deck', 'User', 'Формирование колоды для тренировки'],
            ['POST', '/practice/complete', 'User', 'Завершение сессии, расчет SM-2 и XP'],
            ['GET', '/stats', 'User', 'Личная статистика, уровень и история'],
            ['GET', '/ai/history', 'User', 'История сообщений ИИ-помощника'],
            ['DELETE', '/ai/history', 'User', 'Очистка истории чата с ИИ'],
            ['POST', '/ai/chat', 'User', 'Отправка сообщения ИИ-помощнику'],
            ['GET', '/friends', 'User', 'Список друзей и входящих/исходящих заявок'],
            ['GET', '/users/search', 'User', 'Поиск пользователей для добавления'],
            ['POST', '/friends/request', 'User', 'Отправка заявки в друзья'],
            ['POST', '/friends/:id/respond', 'User', 'Принятие или отклонение заявки'],
            ['DELETE', '/friends/:id', 'User', 'Удаление дружеской связи'],
            ['GET', '/admin/dashboard', 'Admin', 'Сводная статистика и список аккаунтов'],
            ['GET', '/admin/users/:id/detail', 'Admin', 'Подробная карточка пользователя'],
            ['PATCH', '/admin/users/:id/role', 'Admin', 'Изменение роли (user / admin)'],
            ['PATCH', '/admin/users/:id/block', 'Admin', 'Блокировка или разблокировка аккаунта'],
            ['DELETE', '/admin/users/:id', 'Admin', 'Удаление учетной записи'],
            ['GET', '/admin/catalog', 'Admin', 'Список и фильтр общего каталога'],
            ['POST', '/admin/catalog', 'Admin', 'Добавление карточки в общий каталог'],
            ['POST', '/admin/catalog/import', 'Admin', 'Массовый импорт карточек в каталог'],
            ['PATCH', '/admin/catalog/:id', 'Admin', 'Редактирование карточки каталога'],
            ['DELETE', '/admin/catalog/:id', 'Admin', 'Удаление карточки из каталога'],
        ],
        [1.7, 5.9, 1.7, 7.2],
        font_pt=10,
        align_cols=['center', 'left', 'center', 'left'],
    )
    d.add_p(
        'Помимо 42 HTTP-маршрутов функционирует один двусторонний WebSocket-канал /ws/collab, '
        'обрабатывающий события lobby:list, room:create, room:join, room:start, room:invite, '
        'room:rematch, room:answer и room:leave.'
    )

    d.add_heading('3.7 Реализация ключевых функций и алгоритмов', level=2, bm_name='sec_3_7', est_page=23)
    d.add_heading('3.7.1 Аутентификация, токены HMAC и защита от CSRF', level=3, bm_name='sec_3_7_1', est_page=23, before_pt=6)
    d.add_p(
        'После проверки пароля сервис authService.ts выпускает токен, подписанный алгоритмом '
        'HMAC-SHA256 со сроком жизни семь дней. Токен передается клиенту в HttpOnly cookie (с флагами '
        'Secure, SameSite=None и Partitioned для HTTPS) и хранится в оперативной памяти браузера без '
        'записи в localStorage. Реализация подписи токена показана в листинге 3.2.'
    )
    d.add_listing(
        'Листинг 3.2 – Подпись и проверка HMAC-токена сессии в authService.ts',
        read_file_lines('server/services/authService.ts', 28, 66),
    )
    d.add_p(
        'В промежуточном обработчике authMiddleware.ts для всех изменяющих HTTP-запросов (POST, PUT, '
        'PATCH, DELETE), авторизованных через cookie, дополнительно выполняется проверка заголовка '
        'X-Requested-With или совпадения Origin с Host, что препятствует межсайтовой подделке запросов '
        '(CSRF). Фрагмент middleware представлен в листинге 3.3.'
    )
    d.add_listing(
        'Листинг 3.3 – Проверка защиты от CSRF и авторизации в authMiddleware.ts',
        read_file_lines('server/middleware/authMiddleware.ts', 60, 105),
    )
    d.add_p(
        'Такое сочетание HttpOnly cookie и проверки Origin/X-Requested-With минимизирует риски '
        'компрометации сессии как через XSS-уязвимости, так и через CSRF-атаки.'
    )

    d.add_heading('3.7.2 Алгоритм интервального повторения SM-2', level=3, bm_name='sec_3_7_2', est_page=24)
    d.add_p(
        'Для расчета даты следующего повторения карточки в общем модуле src/shared/gamification.ts '
        'реализован алгоритм SuperMemo-2 (SM-2) [15]. Блок-схема алгоритма представлена на рисунке Ж.1 '
        'приложения Ж. При оценке качества ответа три и выше интервал возрастает по правилу '
        '1 день – 6 дней – round(interval · easeFactor); при ошибке счетчик повторений сбрасывается. '
        'Код функции calculateSm2Review приведен в листинге 3.4.'
    )
    d.add_listing(
        'Листинг 3.4 – Реализация алгоритма SM-2 в src/shared/gamification.ts',
        read_file_lines('src/shared/gamification.ts', 74, 118),
    )
    d.add_p(
        'Коэффициент легкости easeFactor ограничен снизу значением 1,3, чтобы сложные слова не '
        'выпадали в бесконечно частый цикл повторов. Размещение функции в каталоге src/shared/ '
        'позволяет переиспользовать единую логику как в серверной части, так и в клиентских предпросмотрах.'
    )

    d.add_heading('3.7.3 Контекстный ИИ-помощник и WebSocket-дуэли', level=3, bm_name='sec_3_7_3', est_page=25)
    d.add_p(
        'Сервис ИИ-помощника (server/services/aiTutorService.ts) поддерживает два системных пресета: '
        '«Изучение» (study) для подробного разбора новой лексики с примерами и «Повторение» (review) '
        'для интерактивной проверки знаний по текущему словарю пользователя. Перед запросом к Gemini API '
        'формируется выборка до 15 карточек из словаря студента. Фрагмент реализации вынесен в листинг Д.1 '
        'приложения Д.'
    )
    d.add_p(
        'Совместные дуэли реального времени реализованы в файле server/ws/collabServer.ts с '
        'серверно-авторитативной моделью состояния. Поле правильного ответа correctAnswer никогда не '
        'отправляется в браузер; вход в завершенную комнату заблокирован; приглашение в игру '
        'допускается только между пользователями с подтвержденной дружбой в таблице friendships. '
        'Фрагмент санитизации состояния комнаты приведен в листинге Д.2 приложения Д.'
    )

    d.add_heading('3.7.4 Пакетный импорт и экспорт RFC-4180 CSV/TSV и JSON', level=3, bm_name='sec_3_7_4', est_page=26)
    d.add_p(
        'Модуль server/utils/csvCatalog.ts реализует собственный потоковый парсер табличных файлов '
        'без сторонних библиотек. Он автоматически снимает метку порядка байтов UTF-8 BOM, определяет '
        'разделитель (запятая, точка с запятой или табуляция), корректно обрабатывает экранированные '
        'кавычки и переводы строк внутри полей, а также поддерживает до 25 000 строк за один импорт. '
        'Экспорт личного словаря добавляет UTF-8 BOM для безошибочного открытия кириллицы в Microsoft '
        'Excel. Ключевая функция разбора приведена в листинге Е.1 приложения Е.'
    )
    d.add_p(
        'Кроме того, для английского каталога реализовано распределение по пяти уровням CEFR (по 300 '
        'слов и 20 грамматических конструкций на уровень) и 18 темам (включая «Мышление и речь» – 349, '
        '«Учеба и наука» – 249, «IT и инженерия» – 245, «Повседневная жизнь» – 214, «Общение» – 157, '
        '«Работа и карьера» – 146, «Путешествия и культура» – 87, «Природа и среда» – 53 и десять '
        'грамматических подкатегорий общей численностью 100 карточек).'
    )

    d.add_heading('3.8 Структура клиентской части', level=2, bm_name='sec_3_8', est_page=27)
    d.add_p(
        'Клиентская часть разработана на React 19.0.1 [16], TypeScript и Tailwind CSS 4.3.3 [17]. '
        'Визуальное оформление выполнено в сдержанной бумажной стилистике с высокой читаемостью и '
        'четкой типографической иерархией. В таблице 3.5 перечислены основные представления интерфейса.'
    )
    d.add_table(
        'Таблица 3.5 – Основные компоненты представлений клиентской части (src/components/)',
        ['Компонент', 'Назначение и основные сценарии'],
        [
            ['GuestLanding.tsx', 'Приветственная страница, обзор возможностей, формы входа и регистрации.'],
            ['AdminSetupView.tsx', 'Мастер первичного создания учетной записи администратора.'],
            ['DashboardView.tsx', 'Сводная панель: прогресс, XP, серия дней, карточки к повторению и быстрый старт.'],
            ['DictionaryView.tsx', 'Личный словарь, фильтр общего каталога EN, добавление, импорт/экспорт CSV и ИИ-заполнение.'],
            ['PracticeArena.tsx', 'Шесть режимов тренировок: карточки, квиз, ввод, конструктор, пары и Cloze.'],
            ['AiTutorView.tsx', 'Интерфейс диалога с ИИ-помощником (study / review) и управление историей.'],
            ['CollabArenaView.tsx', 'Лобби онлайн-дуэлей, создание комнат, приглашения, ходы в реальном времени.'],
            ['FriendsView.tsx', 'Поиск пользователей, заявки в друзья и переход к совместным играм.'],
            ['ProfileView.tsx', 'Редактирование профиля, дневной цели, языка, смена пароля и выход.'],
            ['AdminView.tsx', 'Панель администратора: статистика, пользователи и управление каталогом.'],
        ],
        [4.6, 11.9],
    )
    d.add_p(
        'Для взаимодействия с сервером создан централизованный модуль src/services/apiClient.ts, '
        'который передает заголовок X-Requested-With: XMLHttpRequest, поддерживает отправку cookie и '
        'хранит токен только в памяти вкладки. Общая чистая логика (SM-2, расчет XP, расстояние '
        'Левенштейна, генератор Cloze и дистракторов, японская токенизация через Intl.Segmenter) '
        'вынесена в src/shared/gamification.ts. Озвучивание карточек выполняется модулем '
        'src/utils/speech.ts.'
    )

    d.add_heading('3.9 Контейнеризация в Docker', level=2, bm_name='sec_3_9', est_page=28)
    d.add_p(
        'Для воспроизводимого запуска в любой среде подготовлен многоэтапный Dockerfile [18] на базе '
        'образа node:22-alpine (этап сборки builder выполняет npm run build, этап запуска runner '
        'устанавливает только production-зависимости и запускает приложение от непривилегированного '
        'пользователя node). Встроенная проверка HEALTHCHECK опрашивает /api/health каждые 30 секунд. '
        'Файл docker-compose.yml [19] описывает именованный том lexiforge_data для сохранности файла '
        'SQLite при перезапуске контейнера. Исходные тексты Dockerfile и docker-compose.yml приведены '
        'в листингах З.1 и З.2 приложения З.'
    )
    d.add_p(
        'Конфигурация переменных окружения вынесена в шаблон .env.example (листинг И.1 приложения И), '
        'который не содержит секретных значений и описывает параметры GEMINI_API_KEY, APP_URL, PORT, '
        'DB_PATH, SESSION_SECRET и ADMIN_PASSWORD.'
    )

    d.add_heading('3.10 Рекомендации по публикации через Nginx и HTTPS', level=2, bm_name='sec_3_10', est_page=28)
    d.add_p(
        'В текущей версии курсового проекта контейнер приложения обслуживает клиент, REST API и '
        'WebSocket напрямую на порту 3000. При развертывании в промышленной среде рекомендуется '
        'разместить перед контейнером LexiForge обратный прокси-сервер Nginx [20] с перенаправлением '
        'HTTP (порт 80) на HTTPS (порт 443) по протоколу TLS 1.2/1.3 и заголовками Upgrade/Connection '
        'для корректного проксирования защищенного WebSocket-канала /ws/collab. Рекомендуемый шаблон '
        'конфигурации приведен в листинге И.2 приложения И.'
    )
    d.add_p(
        'В качестве направлений дальнейшего развития для дипломного проектирования выделены переход '
        'со встроенного экспериментального модуля node:sqlite на PostgreSQL с миграциями, добавление '
        'подтверждения email, серверная пагинация маршрута /api/catalog и декомпозиция крупных '
        'компонентов React (PracticeArena, DictionaryView, AdminView).'
    )

    d.add_heading('3.11 Выводы по разделу', level=2, bm_name='sec_3_11', est_page=29)
    d.add_p(
        'Серверная часть «LexiForge» реализована на платформе Node.js v22.24.0 с фреймворком Express '
        '4.21.2 и встроенной СУБД SQLite (node:sqlite), клиентская часть – на React 19.0.1 и Tailwind '
        'CSS 4.3.3. Общий объем исходного кода в каталогах server/ и src/ составляет 13 895 строк. '
        'Программный интерфейс включает 42 HTTP-эндпоинта REST API и один WebSocket-канал /ws/collab.'
    )
    d.add_p(
        'В системе реализованы асинхронное хеширование scrypt, подпись токенов HMAC-SHA256, защита '
        'cookie от CSRF, алгоритм SM-2, ИИ-помощник на базе Google Gemini API, RFC-4180 парсер '
        'CSV/TSV/JSON и многоэтапная сборка Docker.'
    )

    # =========================================================================
    # РАЗДЕЛ 4. ТЕСТИРОВАНИЕ WEB-ПРИЛОЖЕНИЯ
    # =========================================================================
    d.add_heading('4 Тестирование web-приложения', level=1, bm_name='sec_4', est_page=30, new_section=True)
    d.add_heading('4.1 Функциональное тестирование', level=2, bm_name='sec_4_1', est_page=30, before_pt=6)
    d.add_p(
        'Для подтверждения соответствия реализации проектным требованиям выполнено ручное '
        'функциональное тестирование всех 21 группы функций, перечисленных в таблицах 2.2–2.4. '
        'Описание сценариев и фактически полученные результаты сведены в таблицу 4.1.'
    )
    d.add_table(
        'Таблица 4.1 – Результаты ручного функционального тестирования',
        ['№', 'Функция', 'Описание проверки', 'Фактический результат'],
        [
            ['1', 'Доступность сервера', 'Запрос GET /api/health.', 'HTTP 200, сервис активен.'],
            ['2', 'Справочник языков', 'Просмотр списка из пяти языков без входа.', 'EN отмечен полным каталогом, остальные – ручным режимом.'],
            ['3', 'Мастер админа', 'Проверка статуса bootstrap на чистой БД.', 'Доступно однократное создание администратора.'],
            ['4', 'Регистрация', 'Создание аккаунта и попытка повтора email.', 'Новый аккаунт создан (201), дубликат отклонен (409).'],
            ['5', 'Вход и выход', 'Аутентификация и завершение сессии.', 'Выдана HttpOnly cookie, /me возвращает профиль; после выхода 401.'],
            ['6', 'Профиль и пароль', 'Изменение имени, цели XP и смена пароля.', 'Изменения сохранены, вход со старым паролем невозможен.'],
            ['7', 'Смена языка', 'Переключение активного языка в профиле.', 'Значение сохраняется в БД после перезагрузки страницы.'],
            ['8', 'Общий каталог EN', 'Фильтр по уровню A1–C1, теме и поиску.', 'Отображаются точные выборки из 1 600 карточек.'],
            ['9', 'Личный словарь', 'Добавление, правка и удаление карточки.', 'Операции отражаются мгновенно и сохраняются в SQLite.'],
            ['10', 'Копия из каталога', 'Одиночное и пакетное добавление карточек.', 'Дубликаты предотвращаются, записи появляются в словаре.'],
            ['11', 'Импорт/экспорт', 'Экспорт в CSV и импорт CSV/TSV/JSON.', 'Кириллица читается в Excel; ошибки строк возвращаются отчетом.'],
            ['12', 'ИИ-автозаполнение', 'Запрос карточки по термину.', 'При наличии ключа поля заполняются; без ключа – код 503.'],
            ['13', 'Шесть режимов', 'Карточки, квиз, ввод, конструктор, пары, Cloze.', 'Все режимы работают, SM-2 и XP пересчитываются.'],
            ['14', 'Статистика', 'Открытие сводки прогресса и истории.', 'Отображаются XP, уровень, серия дней и прошлые сессии.'],
            ['15', 'ИИ-чат', 'Сообщения в режимах study/review и очистка.', 'История сохраняется по языку и режиму, очищается корректно.'],
            ['16', 'Друзья', 'Поиск, заявка, принятие и удаление связи.', 'Статусы обновляются в таблице friendships без ошибок.'],
            ['17', 'Онлайн-дуэли', 'Комната, игра, ответ и реванш по WS.', 'Очки синхронизируются, правильный ответ скрыт от клиента.'],
            ['18', 'Дашборд админа', 'Запрос статистики ролью user и admin.', 'User получает 403, admin видит сводные показатели.'],
            ['19', 'Детали участника', 'Просмотр прогресса выбранного пользователя.', 'Отображаются словарь, сессии и дата активности.'],
            ['20', 'Роли и блокировка', 'Смена роли и блокировка аккаунта.', 'Заблокированный аккаунт теряет доступ к API.'],
            ['21', 'Каталог админа', 'CRUD и массовый импорт карточек каталога.', 'Новые записи сразу доступны в общем каталоге EN.'],
        ],
        [0.9, 3.4, 5.7, 6.5],
        font_pt=10,
        align_cols=['center', 'left', 'left', 'left'],
    )
    d.add_p(
        'Все 21 функциональная группа успешно прошли проверку: фактическое поведение совпало с '
        'ожидаемым, а негативные сценарии (повторная регистрация, неавторизованный доступ, попытка '
        'доступа пользователя к админ-панели) корректно обрабатываются сервером.'
    )

    d.add_heading('4.2 Автоматизированное тестирование', level=2, bm_name='sec_4_2', est_page=31)
    d.add_p(
        'В репозитории реализовано 10 автоматизированных модульных и сервисных тестов на базе '
        'встроенного модуля node:test [21] и команды npm test (файлы src/shared/gamification.test.ts '
        'и server/services/services.test.ts). Фрагмент теста приведен в листинге К.1 приложения К. '
        'Фактические результаты прогона (общее время 1 481,36 мс) приведены в таблице 4.2.'
    )
    d.add_table(
        'Таблица 4.2 – Результаты автоматизированного тестирования (npm test)',
        ['№', 'Название автоматизированного теста', 'Результат', 'Время, мс'],
        [
            ['1', 'Контроль качества английского каталога (1 600 карточек A1–C1)', 'Пройден', '319,79'],
            ['2', 'Полный серверный сценарий: каталог EN, пакетный импорт, async-авторизация, валидация профиля, SM-2, друзья и администрирование', 'Пройден', '536,88'],
            ['3', 'SM-2 увеличивает интервал при успешном повторении и сбрасывает при ошибке', 'Пройден', '2,40'],
            ['4', 'Расчет игрового опыта (XP) учитывает режим, серию комбо и бонус за 100% точность', 'Пройден', '0,30'],
            ['5', 'Определение уровня и прогресса по XP работает корректно', 'Пройден', '0,33'],
            ['6', 'Нормализация ответов и конструктор грамматических фраз обрабатывают пунктуацию и порядок слов', 'Пройден', '1,87'],
            ['7', 'Генератор вариантов ответа для квиза и игра сопоставления пар формируют корректные наборы', 'Пройден', '0,86'],
            ['8', 'Японские фразы без пробелов корректно разбиваются на токены, склеиваются и нормализуются', 'Пройден', '22,20'],
            ['9', 'Оценка письменных ответов поддерживает расстояние Левенштейна и подсказки', 'Пройден', '0,87'],
            ['10', 'Контекстный пропуск Cloze и умные дистракторы квиза работают корректно', 'Пройден', '0,97'],
        ],
        [0.9, 10.6, 2.5, 2.5],
        font_pt=10,
        align_cols=['center', 'left', 'center', 'right'],
    )
    d.add_p(
        'Все 10 автоматизированных тестов завершились успешно. Комплексный серверный тест № 2 '
        'подтверждает корректность сквозных сценариев на реальной базе данных, а модульный тест № 1 '
        'контролирует полноту всех 1 600 карточек английского каталога.'
    )

    d.add_heading('4.3 Интеграционное тестирование HTTP API', level=2, bm_name='sec_4_3', est_page=32)
    d.add_p(
        'Для проверки совместной работы HTTP-маршрутизатора Express, middleware безопасности, '
        'сервисов и SQLite выполнен последовательный интеграционный прогон из 15 реальных '
        'HTTP-запросов к работающему серверу (http://127.0.0.1:3000). По окончании проверки временная '
        'тестовая учетная запись была удалена. Результаты приведены в таблице 4.3.'
    )
    d.add_table(
        'Таблица 4.3 – Результаты HTTP-интеграционного тестирования (15 запросов)',
        ['№', 'Метод и маршрут', 'HTTP-код', 'Время, мс', 'Проверяемый сценарий'],
        [
            ['1', 'GET /api/health', '200', '25,55', 'Проверка доступности сервера'],
            ['2', 'GET /api/languages', '200', '5,84', 'Получение справочника языков без токена'],
            ['3', 'GET /api/dictionary', '401', '2,97', 'Отказ в доступе к словарю без токена'],
            ['4', 'POST /api/auth/register', '201', '122,49', 'Регистрация нового пользователя'],
            ['5', 'POST /api/auth/register', '409', '6,26', 'Запрет повторной регистрации email'],
            ['6', 'POST /api/auth/login', '200', '95,53', 'Успешный вход пользователя'],
            ['7', 'GET /api/auth/me', '200', '6,29', 'Проверка активной сессии (/me)'],
            ['8', 'GET /api/catalog?language=en', '200', '19,09', 'Загрузка полного каталога EN (1 600 карточек)'],
            ['9', 'POST /api/dictionary', '201', '7,21', 'Добавление слова вручную'],
            ['10', 'GET /api/dictionary/export?language=en', '200', '4,75', 'Экспорт личного словаря в CSV'],
            ['11', 'GET /api/practice/deck?language=en', '200', '4,43', 'Получение колоды для тренировки'],
            ['12', 'POST /api/practice/complete', '200', '5,63', 'Завершение упражнения (SM-2 и XP)'],
            ['13', 'GET /api/stats', '200', '4,84', 'Получение личной статистики'],
            ['14', 'GET /api/admin/dashboard', '403', '4,56', 'Запрет панели администратора роли user'],
            ['15', 'DELETE /api/dictionary/:id', '200', '3,95', 'Удаление добавленной записи словаря'],
        ],
        [0.9, 5.8, 1.9, 2.0, 5.9],
        font_pt=10,
        align_cols=['center', 'left', 'center', 'right', 'left'],
    )
    d.add_p(
        'Все 15 интеграционных HTTP-запросов вернули ожидаемые коды состояния (200, 201, 401, 403, '
        '409) при общем времени прогона 0,34 с. Наиболее длительными операциями закономерно оказались '
        'регистрация (122,49 мс) и вход (95,53 мс), выполняющие стойкое криптографическое хеширование '
        'пароля алгоритмом scrypt.'
    )

    d.add_heading('4.4 Нагрузочное тестирование', level=2, bm_name='sec_4_4', est_page=33)
    d.add_p(
        'Для оценки производительности серверной части под конкурентной нагрузкой проведены два '
        'испытания к работающему серверу: выборка личного словаря (30 записей, сопоставимо с типовой '
        'учебной страницей) и полная выгрузка английского каталога (1 600 карточек в одном JSON). '
        'Скрипт нагрузочной проверки приведен в листинге К.2 приложения К. Результаты зафиксированы '
        'в таблице 4.4.'
    )
    d.add_table(
        'Таблица 4.4 – Результаты нагрузочного тестирования REST API',
        ['Показатель', 'GET /api/dictionary\n(30 записей)', 'GET /api/catalog\n(1 600 карточек)'],
        [
            ['Общее количество запросов', '5 000', '500'],
            ['Параллельность (одновременно)', '100', '50'],
            ['Успешных ответов HTTP 200', '5 000', '500'],
            ['Ошибок и иных HTTP-кодов', '0', '0'],
            ['Общее время выполнения, с', '5,928', '8,141'],
            ['Пропускная способность, запросов/с', '843,38', '61,42'],
            ['Медианная задержка (p50), мс', '60,69', '415,08'],
            ['95-й перцентиль (p95), мс', '112,93', '778,77'],
            ['99-й перцентиль (p99), мс', '132,44', '819,55'],
        ],
        [7.7, 4.4, 4.4],
        align_cols=['left', 'center', 'center'],
    )
    d.add_p(
        'На типовом маршруте словаря сервер устойчиво обслужил 5 000 запросов при 100 параллельных '
        'соединениях со средней пропускной способностью 843,38 запроса в секунду и нулевым числом '
        'ошибок. При полной выгрузке 1 600 карточек пропускная способность снижается до 61,42 запроса '
        'в секунду (p95 = 778,77 мс), что наглядно обосновывает рекомендацию по внедрению серверной '
        'пагинации и кеширования для дальнейшего развития проекта.'
    )

    d.add_heading('4.5 Выводы по разделу', level=2, bm_name='sec_4_5', est_page=34)
    d.add_p(
        'В ходе ручного функционального тестирования проверена 21 функциональная группа – покрытие '
        'составило 100 %, расхождений между ожидаемым и фактическим поведением не выявлено. '
        'Все 10 автоматизированных модульных и сервисных тестов npm test успешно пройдены за '
        '1 481,36 мс. Интеграционный прогон из 15 HTTP-запросов подтвердил корректность '
        'разграничения прав доступа, кодов ошибок и сквозных бизнес-сценариев.'
    )
    d.add_p(
        'Нагрузочное тестирование подтвердило стабильность работы приложения без единого сбоя '
        '(843,38 запроса в секунду на словаре из 30 записей и 61,42 запроса в секунду на полной '
        'выгрузке каталога из 1 600 карточек).'
    )

    # =========================================================================
    # РАЗДЕЛ 5. РУКОВОДСТВО ПОЛЬЗОВАТЕЛЯ
    # =========================================================================
    d.add_heading('5 Руководство пользователя', level=1, bm_name='sec_5', est_page=35, new_section=True)
    d.add_heading('5.1 Главная страница, регистрация и вход', level=2, bm_name='sec_5_1', est_page=35, before_pt=6)
    d.add_p(
        'При открытии веб-приложения гость попадает на главную страницу с описанием возможностей '
        '«LexiForge», перечнем поддерживаемых языков и формой входа или регистрации. Внешний вид '
        'главной страницы представлен на рисунке 5.1.'
    )
    d.add_figure('ui_landing.png', 'Рисунок 5.1 – Главная страница веб-приложения «LexiForge»')
    d.add_p(
        'Для создания новой учетной записи следует переключиться на вкладку регистрации, заполнить '
        'поля имени пользователя, электронной почты, отображаемого имени и пароля, после чего '
        'подтвердить отправку формы. При первом запуске на пустой базе данных дополнительно доступен '
        'мастер создания учетной записи администратора.'
    )

    d.add_heading('5.2 Сводная панель пользователя', level=2, bm_name='sec_5_2', est_page=36)
    d.add_p(
        'После успешной аутентификации открывается главная рабочая панель пользователя, отображающая '
        'текущий уровень опыта XP, дневную цель, серию дней, число карточек к повторению по алгоритму '
        'SM-2 и быстрый переход к тренировкам. Вид панели представлен на рисунке 5.2.'
    )
    d.add_figure('ui_dashboard.png', 'Рисунок 5.2 – Сводная панель пользователя')
    d.add_p(
        'В боковой навигации сгруппированы разделы «Обзор», «Словарь», «Тренажер», «ИИ-помощник», '
        '«Дуэли», «Друзья» и «Профиль». Для пользователей с ролью администратора дополнительно '
        'отображается пункт панели администрирования.'
    )

    d.add_heading('5.3 Личный словарь и каталог английского языка', level=2, bm_name='sec_5_3', est_page=37)
    d.add_p(
        'В разделе «Словарь» пользователь может просматривать и редактировать собственные карточки, '
        'искать записи в общем каталоге английского языка (1 600 карточек уровней A1–C1), фильтровать '
        'их по уровню, теме и типу, добавлять карточки по одной или пакетом, а также выполнять '
        'импорт и экспорт в форматах CSV, TSV и JSON. Интерфейс словаря показан на рисунке 5.3.'
    )
    d.add_figure('ui_dictionary.png', 'Рисунок 5.3 – Раздел словаря и общего каталога')
    d.add_p(
        'Для каждого слова доступна кнопка озвучивания через встроенный синтез речи браузера, а '
        'индикатор освоения наглядно отражает прогресс по алгоритму интервального повторения SM-2.'
    )

    d.add_heading('5.4 Тренажер с шестью режимами упражнений', level=2, bm_name='sec_5_4', est_page=38)
    d.add_p(
        'Раздел «Тренажер» позволяет выбрать один из шести режимов практики: флеш-карточки с оценкой '
        'запоминания, квиз с умными дистракторами, письменный ввод с учетом расстояния Левенштейна, '
        'конструктор фраз (включая японскую сегментацию без пробелов), сопоставление пар и '
        'контекстные пропуски Cloze. Экран выбора режима и тренировки показан на рисунке 5.4.'
    )
    d.add_figure('ui_practice.png', 'Рисунок 5.4 – Экран тренажера с шестью режимами упражнений')
    d.add_p(
        'По завершении раунда клиент отправляет результаты на сервер, где пересчитываются параметры '
        'SM-2 для каждой карточки, начисляется игровой опыт XP с учетом серии правильных ответов '
        '(комбо) и сохраняется запись в истории сессий.'
    )

    d.add_heading('5.5 ИИ-помощник', level=2, bm_name='sec_5_5', est_page=39)
    d.add_p(
        'В разделе «ИИ-помощник» доступны два режима работы: «Изучение» (подробное объяснение слов и '
        'грамматики с примерами) и «Повторение» (интерактивная тренировка по словарю пользователя). '
        'Интерфейс диалога представлен на рисунке 5.5.'
    )
    d.add_figure('ui_ai.png', 'Рисунок 5.5 – Интерфейс диалога с ИИ-помощником')
    d.add_p(
        'История переписки сохраняется отдельно для каждого языка и режима и может быть очищена '
        'одной кнопкой. При отсутствии серверного ключа GEMINI_API_KEY интерфейс отображает '
        'понятное сообщение о временной недоступности функции.'
    )

    d.add_heading('5.6 Совместные дуэли и список друзей', level=2, bm_name='sec_5_6', est_page=40)
    d.add_p(
        'Раздел «Дуэли» реализует совместные викторины в реальном времени по протоколу WebSocket. '
        'Пользователь может создать комнату, присоединиться к открытой игре из лобби или пригласить '
        'подтвержденного друга. Интерфейс игровой арены показан на рисунке 5.6.'
    )
    d.add_figure('ui_collab.png', 'Рисунок 5.6 – Арена совместных дуэлей в реальном времени')
    d.add_p(
        'Раздел «Друзья» предназначен для поиска других участников по логину или имени, управления '
        'входящими и исходящими заявками и просмотра списка подтвержденных друзей. Внешний вид '
        'раздела приведен на рисунке 5.7.'
    )
    d.add_figure('ui_friends.png', 'Рисунок 5.7 – Раздел поиска и списка друзей')
    d.add_p(
        'По завершении дуэли сервер фиксирует итоговый счет каждого участника в таблице '
        'exercise_sessions и начисляет опыт XP; при желании игроки могут мгновенно начать реванш.'
    )

    d.add_heading('5.7 Профиль пользователя и администрирование', level=2, bm_name='sec_5_7', est_page=41)
    d.add_p(
        'На странице «Профиль» пользователь обновляет отображаемое имя, краткую информацию о себе, '
        'дневную цель XP, активный изучаемый язык и пароль своей учетной записи. Внешний вид экрана '
        'профиля показан на рисунке 5.8.'
    )
    d.add_figure('ui_profile.png', 'Рисунок 5.8 – Экран настроек профиля пользователя')
    d.add_p(
        'Пользователям с ролью администратора дополнительно доступна панель администрирования, '
        'включающая вкладки сводной статистики, управления учетными записями (роли, блокировка, '
        'удаление) и редактирования карточек общего каталога с поддержкой массового импорта.'
    )

    d.add_heading('5.8 Выводы по разделу', level=2, bm_name='sec_5_8', est_page=42)
    d.add_p(
        'В данном разделе описано руководство пользователя для всех трех ролей системы «LexiForge». '
        'Инструкции проиллюстрированы восемью актуальными снимками экрана работающего веб-приложения, '
        'отражающими ключевые разделы интерфейса: главную страницу, сводную панель, словарь и '
        'каталог, тренажер, ИИ-помощника, арену дуэлей, друзей и настройки профиля.'
    )

    # =========================================================================
    # ЗАКЛЮЧЕНИЕ
    # =========================================================================
    d.add_heading('Заключение', level=1, centered=True, bm_name='sec_concl', est_page=43, new_section=True)
    d.add_p(
        'В ходе выполнения курсового проекта спроектировано, реализовано и протестировано '
        'полноценное клиент-серверное веб-приложение «LexiForge» для изучения иностранных слов и '
        'грамматических конструкций. По результатам сравнительного анализа трех аналогов (Anki, '
        'Quizlet, Lingualeo) определены ключевые требования и преимущества разрабатываемой системы.'
    )
    d.add_p(
        'Спроектирована и реализована архитектура на базе Node.js v22.24.0, Express 4.21.2, '
        'TypeScript, React 19.0.1 и Tailwind CSS 4.3.3. Реляционная база данных SQLite (node:sqlite) '
        'состоит из шести таблиц и четырех индексов. Подготовлен полный учебный каталог английского '
        'языка на 1 600 карточек (1 500 слов и 100 грамматических конструкций по уровням A1–C1 и '
        '18 темам). Объем исходного кода проекта составляет 13 895 строк.'
    )
    d.add_p(
        'Программный интерфейс включает 42 HTTP-эндпоинта REST API и один двусторонний '
        'WebSocket-канал /ws/collab. Обеспечено разграничение прав для трех ролей (гость, пользователь '
        'и администратор), асинхронное хеширование паролей scrypt, подпись токенов HMAC-SHA256 и '
        'защита cookie-запросов от CSRF. Реализованы алгоритм SM-2, шесть режимов упражнений, '
        'ИИ-помощник на базе Google Gemini API, RFC-4180 парсер CSV/TSV/JSON и многоэтапная сборка '
        'контейнера Docker.'
    )
    d.add_p(
        'Функциональное тестирование охватило 100 % из 21 функциональной группы. Успешно пройдены '
        '10 автоматизированных модульных и сервисных тестов npm test (1 481,36 мс) и 15 интеграционных '
        'HTTP-проверок (0,34 с). Под конкурентной нагрузкой сервер обработал 5 000 запросов словаря '
        'без ошибок со средней скоростью 843,38 запроса в секунду (p95 = 112,93 мс) и 500 полных '
        'выгрузок каталога со скоростью 61,42 запроса в секунду. Поставленная цель курсового '
        'проектирования полностью достигнута.'
    )

    # =========================================================================
    # СПИСОК ИСПОЛЬЗУЕМЫХ ИСТОЧНИКОВ (ГОСТ 7.1-2003, без точки после номера)
    # =========================================================================
    d.add_heading('Список используемых источников', level=1, centered=True, bm_name='sec_bib', est_page=44, new_section=True)
    sources = [
        'Node.js: [среда выполнения JavaScript]. – [Б. м.], 2026. – URL: https://nodejs.org/en/learn (дата обращения: 23.12.2026).',
        'npm: [менеджер пакетов Node.js]. – [Б. м.], 2026. – URL: https://www.npmjs.com/ (дата обращения: 23.12.2026).',
        'Anki: [программа интервального повторения]. – [Б. м.], 2026. – URL: https://apps.ankiweb.net/ (дата обращения: 23.12.2026).',
        'Quizlet: [образовательная веб-платформа]. – [Б. м.], 2026. – URL: https://quizlet.com/ (дата обращения: 23.12.2026).',
        'Lingualeo: [платформа изучения английского языка]. – [Б. м.], 2026. – URL: https://lingualeo.com/ (дата обращения: 23.12.2026).',
        'HTTP/1.1 Semantics (RFC 9110): [спецификация протокола]. – [Б. м.], 2026. – URL: https://www.rfc-editor.org/rfc/rfc9110 (дата обращения: 23.12.2026).',
        'The Transport Layer Security (TLS) Protocol Version 1.3 (RFC 8446). – [Б. м.], 2026. – URL: https://datatracker.ietf.org/doc/html/rfc8446 (дата обращения: 23.12.2026).',
        'The WebSocket Protocol (RFC 6455): [спецификация протокола]. – [Б. м.], 2026. – URL: https://datatracker.ietf.org/doc/html/rfc6455 (дата обращения: 23.12.2026).',
        'Transmission Control Protocol (RFC 9293): [спецификация TCP]. – [Б. м.], 2026. – URL: https://www.rfc-editor.org/rfc/rfc9293 (дата обращения: 23.12.2026).',
        'Express.js: [веб-фреймворк для Node.js]. – [Б. м.], 2026. – URL: https://expressjs.com/ (дата обращения: 23.12.2026).',
        'TypeScript: [типизированный язык программирования]. – [Б. м.], 2026. – URL: https://www.typescriptlang.org/ (дата обращения: 23.12.2026).',
        'Vite: [инструмент сборки фронтенда]. – [Б. м.], 2026. – URL: https://vite.dev/ (дата обращения: 23.12.2026).',
        'Node.js SQLite module (node:sqlite): [документация API]. – [Б. м.], 2026. – URL: https://nodejs.org/api/sqlite.html (дата обращения: 23.12.2026).',
        'Google Gemini API: [документация программного интерфейса]. – [Б. м.], 2026. – URL: https://ai.google.dev/gemini-api/docs (дата обращения: 23.12.2026).',
        'SuperMemo-2 Algorithm: [описание алгоритма интервальных повторений]. – [Б. м.], 2026. – URL: https://www.supermemo.com/en/blog/application-of-a-computer-to-improve-the-results-obtained-in-working-with-the-supermemo-method (дата обращения: 23.12.2026).',
        'React: [библиотека создания пользовательских интерфейсов]. – [Б. м.], 2026. – URL: https://react.dev/ (дата обращения: 23.12.2026).',
        'Tailwind CSS: [CSS-фреймворк]. – [Б. м.], 2026. – URL: https://tailwindcss.com/ (дата обращения: 23.12.2026).',
        'Docker Engine: [платформа контейнеризации]. – [Б. м.], 2026. – URL: https://docs.docker.com/ (дата обращения: 23.12.2026).',
        'Docker Compose: [инструмент оркестрации контейнеров]. – [Б. м.], 2026. – URL: https://docs.docker.com/compose/ (дата обращения: 23.12.2026).',
        'Nginx: [веб-сервер и обратный прокси-сервер]. – [Б. м.], 2026. – URL: https://nginx.org/ (дата обращения: 23.12.2026).',
        'Node.js Test Runner (node:test): [документация модуля]. – [Б. м.], 2026. – URL: https://nodejs.org/api/test.html (дата обращения: 23.12.2026).',
    ]
    d.source_count = len(sources)
    for idx, src in enumerate(sources, start=1):
        d.add_p(f'{idx} {src}', indent=True, align='both', after_pt=3)

    # =========================================================================
    # ПРИЛОЖЕНИЯ А–К
    # =========================================================================
    d.appendix_count = 10

    # Приложение А
    d.add_heading('Приложение А', level=1, centered=True, bm_name='app_a', est_page=45, new_section=True)
    d.add_p('Диаграмма вариантов использования веб-приложения «LexiForge».', indent=False, align='center', suppress_hyphens=True)
    d.add_figure('diagram_usecase_v3.png', 'Рисунок А.1 – Диаграмма вариантов использования', max_w_cm=16.0, max_h_cm=18.0, border=False)
    d.add_p('Диаграмма отображает распределение всех функциональных сценариев между ролями «Гость», «Пользователь» и «Администратор».', indent=True)

    # Приложение Б
    d.add_heading('Приложение Б', level=1, centered=True, bm_name='app_b', est_page=46, new_section=True)
    d.add_p('Логическая ER-схема базы данных SQLite.', indent=False, align='center', suppress_hyphens=True)
    d.add_figure('diagram_er.png', 'Рисунок Б.1 – Логическая схема базы данных', max_w_cm=16.0, max_h_cm=18.0, border=False)
    d.add_p('Схема включает шесть таблиц и пять связей типа «один ко многим» с каскадным удалением пользовательских данных.', indent=True)

    # Приложение В
    d.add_heading('Приложение В', level=1, centered=True, bm_name='app_v', est_page=47, new_section=True)
    d.add_p('Диаграмма архитектуры и развертывания системы.', indent=False, align='center', suppress_hyphens=True)
    d.add_figure('diagram_arch_v2.png', 'Рисунок В.1 – Архитектура веб-приложения', max_w_cm=16.0, max_h_cm=18.0, border=False)
    d.add_p('На диаграмме отражены контейнер Node.js 22 Alpine, встроенная БД SQLite, WebSocket-канал и внешний сервис Google Gemini API.', indent=True)

    # Приложение Г — полный SQL-скрипт (разбит на 2 неразрывных листинга <= 45 строк)
    d.add_heading('Приложение Г', level=1, centered=True, bm_name='app_g', est_page=48, new_section=True)
    d.add_p('SQL-скрипт создания реляционной схемы базы данных и индексов (из server/dal/database.ts).', indent=False, align='center', suppress_hyphens=True)
    d.add_listing(
        'Листинг Г.1 – Создание таблиц users, curated_catalog и dictionary_entries',
        read_file_lines('server/dal/database.ts', 94, 148),
        wrap_width=72,
        font_pt=10,
    )
    d.add_listing(
        'Листинг Г.2 – Создание таблиц exercise_sessions, ai_messages, friendships и индексов',
        read_file_lines('server/dal/database.ts', 150, 200),
        wrap_width=72,
        font_pt=10,
    )
    d.add_p('Индексы обеспечивают быстрый поиск карточек по языку, уровню CEFR, теме и дате прохождения упражнений.', indent=True)

    # Приложение Д — AI и WebSocket
    d.add_heading('Приложение Д', level=1, centered=True, bm_name='app_d', est_page=50, new_section=True)
    d.add_p('Фрагменты сервисов ИИ-помощника и WebSocket-дуэлей.', indent=False, align='center', suppress_hyphens=True)
    d.add_listing(
        'Листинг Д.1 – Формирование клиента и системной инструкции в aiTutorService.ts',
        read_file_lines('server/services/aiTutorService.ts', 12, 62),
        wrap_width=72,
        font_pt=10,
    )
    d.add_listing(
        'Листинг Д.2 – Санитизация вопросов и состояния комнаты в collabServer.ts',
        read_file_lines('server/ws/collabServer.ts', 49, 83),
        wrap_width=72,
        font_pt=10,
    )
    d.add_p('Функция sanitizeQuestionForClient исключает передачу поля correctAnswer в клиентский браузер.', indent=True)

    # Приложение Е — парсер CSV/TSV
    d.add_heading('Приложение Е', level=1, centered=True, bm_name='app_e', est_page=52, new_section=True)
    d.add_p('Фрагмент парсера RFC-4180 CSV/TSV файлов (server/utils/csvCatalog.ts).', indent=False, align='center', suppress_hyphens=True)
    d.add_listing(
        'Листинг Е.1 – Автоопределение разделителя и разбор RFC-4180 CSV/TSV',
        read_file_lines('server/utils/csvCatalog.ts', 42, 100),
        wrap_width=72,
        font_pt=10,
    )
    d.add_p('Парсер поддерживает запятую, точку с запятой, табуляцию, удаление UTF-8 BOM и экранированные кавычки.', indent=True)

    # Приложение Ж — блок-схема SM-2
    d.add_heading('Приложение Ж', level=1, centered=True, bm_name='app_zh', est_page=53, new_section=True)
    d.add_p('Блок-схема алгоритма интервального повторения SM-2.', indent=False, align='center', suppress_hyphens=True)
    d.add_figure('diagram_sm2_v2.png', 'Рисунок Ж.1 – Блок-схема алгоритма SM-2', max_w_cm=14.8, max_h_cm=19.5, border=False)
    d.add_p('Блок-схема выполнена по ГОСТ 19.701-90 и отражает ветвление при успешном ответе (q >= 3) и ошибке (q < 3).', indent=True)

    # Приложение З — Docker
    d.add_heading('Приложение З', level=1, centered=True, bm_name='app_z', est_page=54, new_section=True)
    d.add_p('Файлы контейнеризации веб-приложения.', indent=False, align='center', suppress_hyphens=True)
    d.add_listing(
        'Листинг З.1 – Многоэтапный файл Dockerfile',
        read_file_lines('Dockerfile', 1, 33),
        wrap_width=72,
        font_pt=10,
    )
    d.add_listing(
        'Листинг З.2 – Файл конфигурации docker-compose.yml',
        read_file_lines('docker-compose.yml', 1, 23),
        wrap_width=72,
        font_pt=10,
    )
    d.add_p('Именованный том lexiforge_data гарантирует сохранность базы данных SQLite при пересоздании контейнера.', indent=True)

    # Приложение И — .env.example и рекомендуемый шаблон nginx.conf
    d.add_heading('Приложение И', level=1, centered=True, bm_name='app_i', est_page=55, new_section=True)
    d.add_p('Конфигурация окружения и рекомендуемый шаблон обратного прокси-сервера Nginx.', indent=False, align='center', suppress_hyphens=True)
    d.add_listing(
        'Листинг И.1 – Шаблон переменных окружения .env.example',
        read_file_lines('.env.example', 1, 18),
        wrap_width=72,
        font_pt=10,
    )
    nginx_template = (
        '# Рекомендуемый шаблон для промышленной публикации (в текущем репо не активирован)\n'
        'server {\n'
        '    listen 80;\n'
        '    server_name lexiforge.example.com;\n'
        '    return 301 https://$host$request_uri;\n'
        '}\n'
        'server {\n'
        '    listen 443 ssl;\n'
        '    server_name lexiforge.example.com;\n'
        '    ssl_protocols TLSv1.2 TLSv1.3;\n'
        '    location / {\n'
        '        proxy_pass http://lexiforge:3000;\n'
        '        proxy_set_header Host $host;\n'
        '        proxy_set_header X-Forwarded-Proto https;\n'
        '    }\n'
        '    location /ws/collab {\n'
        '        proxy_pass http://lexiforge:3000/ws/collab;\n'
        '        proxy_http_version 1.1;\n'
        '        proxy_set_header Upgrade $http_upgrade;\n'
        '        proxy_set_header Connection "upgrade";\n'
        '    }\n'
        '}'
    )
    d.add_listing(
        'Листинг И.2 – Рекомендуемый шаблон nginx.conf с поддержкой HTTPS и WSS',
        nginx_template,
        wrap_width=72,
        font_pt=10,
    )
    d.add_p('Данный шаблон приведен в качестве рекомендации для переноса системы на публичный домен с TLS-сертификатом.', indent=True)

    # Приложение К — тесты и нагрузочный скрипт
    d.add_heading('Приложение К', level=1, centered=True, bm_name='app_k', est_page=56, new_section=True)
    d.add_p('Фрагменты автоматизированных тестов и скрипта нагрузочного тестирования.', indent=False, align='center', suppress_hyphens=True)
    d.add_listing(
        'Листинг К.1 – Модульный тест алгоритма SM-2 и расчета XP (gamification.test.ts)',
        read_file_lines('src/shared/gamification.test.ts', 20, 63),
        wrap_width=72,
        font_pt=10,
    )
    load_script = (
        'const requests = 5000, parallel = 100;\n'
        'let ok = 0, errors = 0;\n'
        'const times = [];\n'
        'const start = performance.now();\n'
        'for (let sent = 0; sent < requests; sent += parallel) {\n'
        '  const batch = Math.min(parallel, requests - sent);\n'
        '  await Promise.all(Array.from({ length: batch }, async () => {\n'
        '    const t0 = performance.now();\n'
        '    try {\n'
        '      const res = await fetch(url, { headers });\n'
        '      await res.arrayBuffer();\n'
        '      if (res.status === 200) ok++; else errors++;\n'
        '    } catch { errors++; }\n'
        '    times.push(performance.now() - t0);\n'
        '  }));\n'
        '}\n'
        'const seconds = (performance.now() - start) / 1000;\n'
        'console.log({ ok, errors, rps: (requests / seconds).toFixed(2) });'
    )
    d.add_listing(
        'Листинг К.2 – Сценарий нагрузочного тестирования HTTP API (Node.js fetch)',
        load_script,
        wrap_width=72,
        font_pt=10,
    )
    d.add_p('Приведенные тесты подтверждают точность алгоритма SM-2, системы опыта XP и стабильность REST API под нагрузкой.', indent=True)

    ref_stats = d.save(toc_sec_idx)
    return d, ref_stats


if __name__ == '__main__':
    builder, stats = build_document()
    print('BUILD OK:', OUT_DOCX, OUT_MD)
    print('STATS:', stats)
    print('DOCX bytes:', os.path.getsize(OUT_DOCX))
    print('MD bytes:', os.path.getsize(OUT_MD))
    print('Embedded images:', len(builder.media))
