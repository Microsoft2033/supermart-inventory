export default function printReceipt(el: HTMLElement) {
  const printWindow = window.open('', '_blank', 'width=800,height=900');
  if (!printWindow) return;

  printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
<title>Receipt</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }

  html, body {
    width: 100%;
    height: 100%;
  }

  body {
    font-family: 'Courier New', monospace;
    color: #000;
    font-size: 12px;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding-top: 40px;
  }

  .receipt-wrapper {
    width: 80mm;
    padding: 6mm;
    border: 1px dashed #ccc;
    background: #fff;
  }

  .header { text-align: center; margin-bottom: 10px; }
  .store-name { font-size: 20px; font-weight: bold; margin-bottom: 4px; letter-spacing: 1px; }
  .store-info { font-size: 11px; color: #333; line-height: 1.5; }

  .divider { border: none; border-top: 1px dashed #000; margin: 10px 0; }

  .meta { font-size: 11px; color: #333; line-height: 1.6; }

  .items { margin: 0; }
  .item { margin-bottom: 8px; }
  .item-name { font-weight: bold; font-size: 12px; }
  .item-detail { font-size: 11px; color: #555; }
  .item-row { display: flex; justify-content: space-between; align-items: center; }

  .totals { font-size: 12px; }
  .total-row { display: flex; justify-content: space-between; padding: 3px 0; }
  .grand-total {
    font-size: 16px;
    font-weight: bold;
    border-top: 2px dashed #000;
    padding-top: 6px;
    margin-top: 6px;
  }

  .footer {
    text-align: center;
    font-size: 11px;
    color: #555;
    margin-top: 10px;
    padding-top: 6px;
  }

  .discount { color: #c00; }

  @media print {
    body {
      padding-top: 0;
    }

    .receipt-wrapper {
      border: none;
      margin: 0 auto;
    }

    @page {
      size: auto;
      margin: 15mm auto;
    }
  }
</style>
</head>
<body>
  <div class="receipt-wrapper">
    ${el.innerHTML}
  </div>
</body>
</html>`);

  printWindow.document.close();

  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
      printWindow.onafterprint = () => printWindow.close();
    }, 250);
  };
}
