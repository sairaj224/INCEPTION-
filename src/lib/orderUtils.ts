import { PlacedOrder } from '../types';

export function formatDeliveryEta(
  date?: string,
  time?: string,
  legacy?: string
): string {
  const parts: string[] = [];
  if (date && date.trim()) {
    const parsed = new Date(`${date.trim()}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      parts.push(
        parsed.toLocaleDateString('en-IN', {
          weekday: 'short',
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      );
    } else {
      parts.push(date.trim());
    }
  }
  if (time && time.trim()) {
    parts.push(time.trim());
  }
  if (parts.length > 0) return parts.join(' • ');
  return legacy || '';
}

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function openPrintableInvoice(order: PlacedOrder) {
  const eta = formatDeliveryEta(
    order.estimatedDeliveryDate,
    order.estimatedDeliveryTime,
    order.estimatedDelivery
  );
  const placedDate = new Date(order.createdAt).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  const rowsHtml = (order.items || [])
    .map(
      (it) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;">${escapeHtml(it.productName)}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;text-align:center;">${it.quantity}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;text-align:right;">₹${it.price}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;text-align:right;font-weight:600;">₹${it.price * it.quantity}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Invoice ${escapeHtml(order.orderId)} | Inception Labs</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #18181b; margin: 0; padding: 32px; background: #fff; }
    .wrap { max-width: 720px; margin: 0 auto; border: 1px solid #e4e4e7; border-radius: 12px; padding: 28px; }
    .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #18181b; padding-bottom: 16px; margin-bottom: 20px; }
    .brand { font-size: 20px; font-weight: 800; letter-spacing: -0.02em; }
    .muted { color: #71717a; font-size: 12px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; font-size: 13px; }
    .box { background: #fafafa; border: 1px solid #e4e4e7; border-radius: 8px; padding: 12px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 16px; }
    th { background: #f4f4f5; padding: 10px 8px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #52525b; }
    .totals { width: 260px; margin-left: auto; font-size: 13px; }
    .totals div { display: flex; justify-content: space-between; padding: 4px 0; }
    .grand { border-top: 2px solid #18181b; margin-top: 6px; padding-top: 8px; font-weight: 800; font-size: 16px; }
    .actions { margin-top: 24px; text-align: right; }
    button { background: #18181b; color: #fff; border: 0; border-radius: 8px; padding: 10px 18px; font-weight: 600; cursor: pointer; }
    @media print { .actions { display: none; } body { padding: 0; } .wrap { border: 0; } }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="top">
      <div>
        <div class="brand">INCEPTION LABS</div>
        <div class="muted">Electronics Components &amp; Project Kits</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:16px;font-weight:700;">ORDER INVOICE</div>
        <div style="font-family:monospace;font-size:13px;">#${escapeHtml(order.orderId)}</div>
        <div class="muted">${escapeHtml(placedDate)}</div>
      </div>
    </div>
    <div class="grid">
      <div class="box">
        <div class="muted" style="font-weight:700;text-transform:uppercase;margin-bottom:4px;">Bill / Deliver To</div>
        <div style="font-weight:700;">${escapeHtml(order.buyer?.name || '')}</div>
        <div>${escapeHtml(order.buyer?.hostelAddress || '')}</div>
        ${order.buyer?.city || order.buyer?.state || order.buyer?.pinCode ? `<div>${escapeHtml([order.buyer?.city, order.buyer?.state].filter(Boolean).join(', '))}${order.buyer?.pinCode ? ` - ${escapeHtml(order.buyer.pinCode)}` : ''}</div>` : ''}
        ${order.buyer?.phone ? `<div>Phone: ${escapeHtml(order.buyer.phone)}</div>` : ''}
        ${order.buyer?.email ? `<div>Email: ${escapeHtml(order.buyer.email)}</div>` : ''}
      </div>
      <div class="box">
        <div class="muted" style="font-weight:700;text-transform:uppercase;margin-bottom:4px;">Order Info</div>
        <div><strong>Status:</strong> ${escapeHtml(order.status === 'Completed' ? 'Delivered' : order.status)}</div>
        <div><strong>Payment:</strong> ${escapeHtml(order.paymentMethod || 'COD')}</div>
        ${eta ? `<div style="margin-top:4px;"><strong>Expected Delivery:</strong><br/>${escapeHtml(eta)}</div>` : ''}
      </div>
    </div>
    <table>
      <thead>
        <tr>
          <th>Component</th>
          <th style="text-align:center;">Qty</th>
          <th style="text-align:right;">Unit Price</th>
          <th style="text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <div class="totals">
      <div><span>Subtotal</span><span>₹${order.subtotal}</span></div>
      ${order.kitFee > 0 ? `<div><span>Layout Kit</span><span>₹${order.kitFee}</span></div>` : ''}
      ${order.discount > 0 ? `<div><span>Discount${order.couponCode ? ` (${escapeHtml(order.couponCode)})` : ''}</span><span>-₹${order.discount}</span></div>` : ''}
      <div class="grand"><span>Grand Total</span><span>₹${order.grandTotal}</span></div>
    </div>
    <div class="actions"><button onclick="window.print()">Print / Save PDF</button></div>
  </div>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=820,height=760');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
  }
}

export function exportOrdersToCsv(orders: PlacedOrder[]) {
  const csvEsc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const headers = [
    'Order ID',
    'Created At',
    'Status',
    'Buyer Name',
    'Email',
    'Phone',
    'Address',
    'City',
    'State',
    'PIN',
    'Items',
    'Subtotal',
    'Kit Fee',
    'Discount',
    'Coupon',
    'Grand Total',
    'Payment Method',
    'Estimated Delivery',
  ];
  const lines = [headers.map(csvEsc).join(',')];
  orders.forEach((o) => {
    const itemsText = (o.items || []).map((i) => `${i.quantity}x ${i.productName}`).join('; ');
    const eta = formatDeliveryEta(o.estimatedDeliveryDate, o.estimatedDeliveryTime, o.estimatedDelivery);
    lines.push(
      [
        o.orderId,
        o.createdAt,
        o.status,
        o.buyer?.name || '',
        o.buyer?.email || o.userEmail || '',
        o.buyer?.phone || '',
        o.buyer?.hostelAddress || '',
        o.buyer?.city || '',
        o.buyer?.state || '',
        o.buyer?.pinCode || '',
        itemsText,
        o.subtotal,
        o.kitFee,
        o.discount,
        o.couponCode || '',
        o.grandTotal,
        o.paymentMethod || '',
        eta,
      ]
        .map(csvEsc)
        .join(',')
    );
  });
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `inception-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
