# Gateway records single-row mobile design

## Intent
On portrait mobile widths, keep the five Gateway Records event filters (`全部`, `异常`, `未知占位符`, `外带风险`, `脱敏失败`) in one row at their existing size. When they exceed available width, let only the filter-controls area scroll horizontally.

## Scope
- Target only `RecordsSection` and its `.pgw-recs__controls` wrapper.
- Preserve the host `SegmentedControl` equal-width grid, selection indicator, label typography, and keyboard focus behavior.
- Keep the `记录` heading, status text, other panels, and page width unaffected.
- Do not edit the installed profile or publish a new package without an explicit request.

## Alternatives
- Wrapping tabs and hiding/replacing the indicator was rejected because it changed the real one-row control.
- Reducing label size was rejected because the user selected local horizontal scrolling instead.
- Selected: constrain the wrapper to available width, allow horizontal scrolling within it, and retain the host tablist's intrinsic single-row width so the indicator math remains valid.

## Acceptance
At narrow widths, all five tabs stay on one row, the host indicator remains visible and aligned, and horizontal overflow is confined to `.pgw-recs__controls`. Desktop behavior and host keyboard focus styling are unchanged.
