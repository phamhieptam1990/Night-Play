/* Webhook SePay: header "Authorization: Apikey <SEPAY_API_KEY>"; body: id, transferType, transferAmount, content, accountNumber.
   Chỉ lưu khoản LIÊN QUAN tới web: nội dung có mã đơn, hoặc số tiền đúng bằng giá một gói đang bán.
   Khoản khác (tiền cá nhân) không ghi vào CSDL, không ghi log, vẫn trả 200 để SePay không gửi lại. */
"use strict";

module.exports = function install(d) {
  const { route, out, db, safeEq, CFG, PLANS, learn, ngai, grant } = d;
  const isPlanPrice = amount => [PLANS, learn.plans(), ngai.plans()].some(t => Object.values(t).some(p => p.amount === amount));

  route("POST", /^\/api\/webhook\/sepay$/, async ({ headers, body }) => {
    if (!safeEq(String(headers.authorization || ""), "Apikey " + CFG.webhookKey)) return out(401, { success: false });
    if (body.transferType !== "in") return out(200, { success: true });
    const txId = String(body.id ?? body.referenceCode ?? "");
    if (!txId) return out(400, { success: false });
    const amount = Math.round(Number(body.transferAmount));
    if (!Number.isFinite(amount) || amount <= 0) return out(400, { success: false });
    const account = body.accountNumber == null ? null : String(body.accountNumber);
    const content = String(body.content || "");
    const m = content.toUpperCase().replace(/[^A-Z0-9]/g, "").match(/NP[A-HJ-NP-Z2-9]{8}/);
    if (!m && !isPlanPrice(amount)) return out(200, { success: true });

    await db.tx(async c => {
      /* khoá đơn trước để 2 webhook cùng đơn chạy tuần tự */
      const wrongAccount = account !== null && account.replace(/\W/g, "") !== CFG.bankAccount.replace(/\W/g, "");
      const order = !wrongAccount && m ? (await c.query("select * from orders where code = $1 for update", [m[0]])).rows[0] : undefined;
      let result;
      if (wrongAccount) result = "wrong_account";                                      // giao dịch của tài khoản khác
      else if (!order) result = "unmatched";
      else if (amount < order.amount) result = "underpaid";                            // thiếu tiền: không cấp, xử lý tay
      else if (order.status === "paid") result = "duplicate";                          // đơn đã trả rồi, khoản này cần hoàn/xử lý tay
      else result = "granted";                                                         // nhận cả đơn đã hết hạn vì tiền đã vào
      /* tx.id là PK: webhook gọi lại → conflict → bỏ qua, không cấp lần 2 */
      const ins = await c.query(
        `insert into txs(id, amount, content, account, order_id, result, raw) values ($1, $2, $3, $4, $5, $6, $7)
         on conflict (id) do nothing returning id`,
        [txId, amount, content.slice(0, 200), account, order && result !== "wrong_account" ? order.id : null, result, JSON.stringify(body).slice(0, 4000)]);
      if (ins.rowCount === 1 && result === "granted") await (learn.isLearnPlan(order.plan) ? learn.grant(c, order, txId) : ngai.isNgaiPlan(order.plan) ? ngai.grant(c, order, txId) : grant(c, order, txId));
    });
    return out(200, { success: true });
  });
};
