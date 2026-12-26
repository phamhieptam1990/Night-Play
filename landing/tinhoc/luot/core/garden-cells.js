/* Số ô của khu vườn (core/garden.js). Tách riêng, không dính three.js, để dữ liệu bài và robot kiểm chạy được bằng node. */
export const CELLS = 12;
export const CELL_OK = (v) => Number.isInteger(v) && v >= 0 && v < CELLS;
