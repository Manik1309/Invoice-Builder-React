
import React, { useState, useRef, useEffect } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function InvoiceBuilder() {
  const [client, setClient] = useState({ name: "", address: "" });
  const [invoiceMeta, setInvoiceMeta] = useState({ number: "INV-001", date: new Date().toISOString().slice(0, 10), taxRate: 18 });
  const [items, setItems] = useState([
    { id: 1, description: "Basket Ball", qty: 1, rate: 2000, amount: 1000 },
  ]);
  const invoiceRef = useRef(null);

  useEffect(() => {
    recalcAmounts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function addItem() {
    const nextId = items.length ? Math.max(...items.map(i => i.id)) + 1 : 1;
    setItems([...items, { id: nextId, description: "", qty: 1, rate: 0, amount: 0 }]);
  }

  function updateItem(id, field, value) {
    const updated = items.map(it => {
      if (it.id !== id) return it;
      const copy = { ...it, [field]: field === "description" ? value : Number(value || 0) };
      copy.amount = Number((copy.qty * copy.rate).toFixed(2));
      return copy;
    });
    setItems(updated);
  }

  function removeItem(id) {
    setItems(items.filter(it => it.id !== id));
  }

  function recalcAmounts() {
    setItems(prev => prev.map(it => ({ ...it, amount: Number((it.qty * it.rate).toFixed(2)) })));
  }

  const subtotal = items.reduce((s, it) => s + Number(it.amount || 0), 0);
  const tax = Number(((subtotal * Number(invoiceMeta.taxRate || 0)) / 100).toFixed(2));
  const total = Number((subtotal + tax).toFixed(2));


// async function exportPDF() {
//   if (!invoiceRef.current) return;

//   // Deep clone and inline computed styles for each element, including ::before and ::after
//   function cloneAndInlineAllStyles(node) {
//     const clone = node.cloneNode(true);

//     // Helper to inline computed styles for a single element
//     function inlineStyles(origEl, cloneEl) {
//       try {
//         const computed = window.getComputedStyle(origEl);
//         // iterate all computed properties and set them on clone as inline styles
//         for (let i = 0; i < computed.length; i++) {
//           const propName = computed.item(i);
//           const propValue = computed.getPropertyValue(propName);
//           if (propValue) {
//             try {
//               cloneEl.style.setProperty(propName, propValue, "important");
//             } catch (e) {
//               // some properties are read-only or may fail; ignore
//             }
//           }
//         }
//         // Copy width/height as explicit if element has layout
//         if (origEl instanceof HTMLElement) {
//           // ensure box sizing and explicit sizes to preserve layout
//           const rect = origEl.getBoundingClientRect();
//           if (rect.width) cloneEl.style.width = rect.width + "px";
//           if (rect.height) cloneEl.style.height = rect.height + "px";
//         }
//       } catch (err) {
//         // ignore compute failures for cross-origin resources etc.
//       }

//       // Handle pseudo-elements ::before and ::after
//       ["::before", "::after"].forEach(pseudo => {
//         try {
//           const pseudoStyle = window.getComputedStyle(origEl, pseudo);
//           const content = pseudoStyle.getPropertyValue("content");
//           if (content && content !== "none") {
//             // create an element inside cloneEl to emulate pseudo
//             const pseudoEl = document.createElement("span");
//             // mark so we can identify
//             pseudoEl.setAttribute("data-cloned-pseudo", pseudo === "::before" ? "before" : "after");
//             // some user agents include surrounding quotes in content; strip them
//             let text = content.replace(/^["']|["']$/g, "");
//             if (text) pseudoEl.textContent = text;
//             // inline all pseudo computed styles
//             for (let i = 0; i < pseudoStyle.length; i++) {
//               const name = pseudoStyle.item(i);
//               const val = pseudoStyle.getPropertyValue(name);
//               if (val) {
//                 try {
//                   pseudoEl.style.setProperty(name, val, "important");
//                 } catch (e) {}
//               }
//             }
//             // pseudo before should be first child
//             if (pseudo === "::before") {
//               cloneEl.insertBefore(pseudoEl, cloneEl.firstChild);
//             } else {
//               cloneEl.appendChild(pseudoEl);
//             }
//           }
//         } catch (e) {
//           // ignore
//         }
//       });
//     }

//     // Walk original & clone in sync
//     function walk(origNode, clonedNode) {
//       if (origNode.nodeType === Node.ELEMENT_NODE && clonedNode.nodeType === Node.ELEMENT_NODE) {
//         inlineStyles(origNode, clonedNode);
//       }
//       const origChildren = origNode.childNodes || [];
//       const clonedChildren = clonedNode.childNodes || [];
//       for (let i = 0; i < origChildren.length; i++) {
//         if (clonedChildren[i]) {
//           walk(origChildren[i], clonedChildren[i]);
//         }
//       }
//     }

//     walk(node, clone);
//     return clone;
//   }

//   try {
//     const original = invoiceRef.current;
//     const clone = cloneAndInlineAllStyles(original);

//     // Ensure clone uses the same width as original (A4 width if you want)
//     clone.style.boxSizing = "border-box";
//     clone.style.position = "fixed";
//     clone.style.left = "-10000px";
//     clone.style.top = "0";
//     // Match original layout width (use original.offsetWidth or explicit A4 mm->px if you prefer)
//     clone.style.width = original.offsetWidth + "px";
//     // Force a white background so html2canvas won't be transparent
//     clone.style.backgroundColor = "#ffffff";

//     document.body.appendChild(clone);

//     // call html2canvas on the clone
//     const canvas = await html2canvas(clone, {
//       scale: 2,
//       useCORS: true,
//       backgroundColor: "#ffffff",
//       // allowTaint: false, // depending on cross-origin images
//     });

//     // cleanup
//     document.body.removeChild(clone);

//     // create PDF
//     const imgData = canvas.toDataURL("image/png");
//     const pdf = new jsPDF({ unit: "mm", format: "a4" });
//     const imgProps = pdf.getImageProperties(imgData);
//     const pdfWidth = pdf.internal.pageSize.getWidth();
//     const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
//     pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
//     pdf.save(`${invoiceMeta.number || "invoice"}.pdf`);
//   } catch (err) {
//     console.error("PDF export failed:", err);
//     alert("PDF export failed. See console for details.");
//   }
// }

async function exportPDF() {
  if (!invoiceRef.current) return;

  const disabledSheets = [];
  try {
    Array.from(document.styleSheets).forEach(ss => {
      try {
        const rules = ss.cssRules; 
        if (!rules) return;
        for (let i = 0; i < rules.length; i++) {
          const cssText = rules[i].cssText;
          if (cssText && cssText.includes("oklch(")) {
            ss.disabled = true;
            disabledSheets.push(ss);
            break;
          }
        }
      } catch (e) {
        // cross-origin CSS cannot be read - ignore
      }
    });
  } catch (e) {
    // ignore (shouldn't happen)
  }


  function cloneAndInlineAllStyles(node) {
    const clone = node.cloneNode(true);

    function inlineStyles(origEl, cloneEl) {
      try {
        const computed = window.getComputedStyle(origEl);
        for (let i = 0; i < computed.length; i++) {
          const prop = computed.item(i);
          const val = computed.getPropertyValue(prop);
          if (val) {
            try {
              cloneEl.style.setProperty(prop, val, "important");
            } catch (err) {
              /* ignore */
            }
          }
        }
        if (origEl instanceof HTMLElement) {
          const rect = origEl.getBoundingClientRect();
          if (rect.width) cloneEl.style.width = rect.width + "px";
          if (rect.height) cloneEl.style.height = rect.height + "px";
        }
      } catch (err) {
        // ignore computed style failures
      }

      // copy pseudo-elements ::before and ::after if they contain content
      ["::before", "::after"].forEach(pseudo => {
        try {
          const ps = window.getComputedStyle(origEl, pseudo);
          const content = ps.getPropertyValue("content");
          if (content && content !== "none") {
            const pseudoEl = document.createElement("span");
            pseudoEl.setAttribute("data-cloned-pseudo", pseudo === "::before" ? "before" : "after");
            let text = content.replace(/^["']|["']$/g, "");
            if (text) pseudoEl.textContent = text;
            for (let i = 0; i < ps.length; i++) {
              const name = ps.item(i);
              const value = ps.getPropertyValue(name);
              if (value) {
                try {
                  pseudoEl.style.setProperty(name, value, "important");
                } catch (e) {}
              }
            }
            if (pseudo === "::before") cloneEl.insertBefore(pseudoEl, cloneEl.firstChild);
            else cloneEl.appendChild(pseudoEl);
          }
        } catch (e) {
          // ignore
        }
      });
    }

    function walk(oNode, cNode) {
      if (oNode.nodeType === Node.ELEMENT_NODE && cNode.nodeType === Node.ELEMENT_NODE) {
        inlineStyles(oNode, cNode);
      }
      const oChildren = oNode.childNodes || [];
      const cChildren = cNode.childNodes || [];
      for (let i = 0; i < oChildren.length; i++) {
        if (cChildren[i]) walk(oChildren[i], cChildren[i]);
      }
    }

    walk(node, clone);
    return clone;
  }


  let clone;
  try {
    const original = invoiceRef.current;
    clone = cloneAndInlineAllStyles(original);

    clone.style.boxSizing = "border-box";
    clone.style.position = "fixed";
    clone.style.left = "-10000px";
    clone.style.top = "0";
    clone.style.width = original.offsetWidth + "px";
    clone.style.backgroundColor = "#ffffff";

    document.body.appendChild(clone);

    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${invoiceMeta.number || "invoice"}.pdf`);
  } catch (err) {
    console.error("PDF export failed:", err);
    alert("PDF export failed. See console for details.");
  } finally {
    // cleanup clone
    try {
      if (clone && clone.parentNode) clone.parentNode.removeChild(clone);
    } catch (e) {}
    // re-enable any disabled sheets
    try {
      disabledSheets.forEach(ss => (ss.disabled = false));
    } catch (e) {}
  }
}



  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl md:text-3xl font-extrabold">Invoice Builder</h1>
          <div className="space-x-2">
            <button onClick={() => window.print()} className="px-4 py-2 rounded-lg border hover:bg-slate-100">Print</button>
            <button onClick={exportPDF} className="px-4 py-2 rounded-lg bg-slate-900 text-white hover:opacity-90">Export PDF</button>
          </div>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left: Form */}
          <section className="md:col-span-1 bg-white p-4 rounded-lg shadow-sm">
            <h2 className="font-semibold mb-2">Client & Invoice Info</h2>
            <div className="space-y-3">
              <label className="block">
                <span className="text-sm font-medium">Client Name</span>
                <input value={client.name} onChange={e => setClient({ ...client, name: e.target.value })} className="mt-1 block w-full rounded-md border px-3 py-2" placeholder="Client name" />
              </label>
              <label className="block">
                <span className="text-sm font-medium">Address</span>
                <textarea value={client.address} onChange={e => setClient({ ...client, address: e.target.value })} className="mt-1 block w-full rounded-md border px-3 py-2" rows={3} placeholder="Client address" />
              </label>
              <label className="block">
                <span className="text-sm font-medium">Invoice Number</span>
                <input value={invoiceMeta.number} onChange={e => setInvoiceMeta({ ...invoiceMeta, number: e.target.value })} className="mt-1 block w-full rounded-md border px-3 py-2" />
              </label>
              <label className="block">
                <span className="text-sm font-medium">Invoice Date</span>
                <input type="date" value={invoiceMeta.date} onChange={e => setInvoiceMeta({ ...invoiceMeta, date: e.target.value })} className="mt-1 block w-full rounded-md border px-3 py-2" />
              </label>
              <label className="block">
                <span className="text-sm font-medium">Tax Rate (%)</span>
                <input type="number" value={invoiceMeta.taxRate} onChange={e => setInvoiceMeta({ ...invoiceMeta, taxRate: Number(e.target.value || 0) })} className="mt-1 block w-full rounded-md border px-3 py-2" />
              </label>
            </div>
          </section>

          {/* Right: Invoice preview and items */}
          <section className="md:col-span-2">
            <div ref={invoiceRef} className="bg-white p-6 rounded-lg shadow-md print:p-0 print:shadow-none" style={{ width: "210mm", maxWidth: "100%" }}>
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-green-600">GUVI STORE</h3>
                  <p className="text-sm">Chennai<br/>TamilNadu</p>
                </div>
                <div className="text-right">
                  <div className="text-sm">Invoice</div>
                  <div className="font-semibold text-lg">{invoiceMeta.number}</div>
                  <div className="text-sm">Date: {invoiceMeta.date}</div>
                </div>
              </div>

              <div className="mb-6">
                <div className="text-sm font-medium">Bill To:</div>
                <div className="text-base font-semibold">{client.name || "Client name"}</div>
                <div className="text-sm whitespace-pre-line">{client.address || "Client address"}</div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="text-left p-3">Description</th>
                      <th className="text-right p-3">Qty</th>
                      <th className="text-right p-3">Rate</th>
                      <th className="text-right p-3">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(it => (
                      <tr key={it.id} className="border-b">
                        <td className="p-3">{it.description || "-"}</td>
                        <td className="p-3 text-right">{it.qty}</td>
                        <td className="p-3 text-right">{it.rate.toFixed(2)}</td>
                        <td className="p-3 text-right">{it.amount.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex justify-end">
                <div className="w-full md:w-1/3">
                  <div className="flex justify-between py-2 border-b"><div>Subtotal</div><div>{subtotal.toFixed(2)}</div></div>
                  <div className="flex justify-between py-2 border-b"><div>Tax ({invoiceMeta.taxRate}%)</div><div>{tax.toFixed(2)}</div></div>
                  <div className="flex justify-between py-3 font-semibold text-lg"><div>Total</div><div>{total.toFixed(2)}</div></div>
                </div>
              </div>

              <div className="mt-8 text-sm text-slate-600">Thank you for your business.</div>
            </div>

            {/* Controls for editing line items */}
            <div className="mt-4 bg-white p-4 rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Invoice Items</h3>
                <button onClick={addItem} className="px-3 py-1 rounded-md border hover:bg-slate-50">+ Add item</button>
              </div>

              <div className="space-y-3">
                {items.map(it => (
                  <div key={it.id} className="grid grid-cols-12 gap-2 items-center">
                    <input className="col-span-6 md:col-span-6 rounded-md border px-2 py-2" placeholder="Description" value={it.description} onChange={e => updateItem(it.id, "description", e.target.value)} />
                    <input className="col-span-2 md:col-span-2 rounded-md border px-2 py-2" type="number" min="0" value={it.qty} onChange={e => updateItem(it.id, "qty", e.target.value)} />
                    <input className="col-span-2 md:col-span-2 rounded-md border px-2 py-2" type="number" min="0" value={it.rate} onChange={e => updateItem(it.id, "rate", e.target.value)} />
                    <div className="col-span-1 md:col-span-1 text-right">{it.amount.toFixed(2)}</div>
                    <div className="col-span-1 md:col-span-1 text-right">
                      <button onClick={() => removeItem(it.id)} className="px-2 py-1 rounded-md text-sm border">Delete</button>
                    </div>
                  </div>
                ))}

                <div className="pt-2 flex justify-end">
                  <button onClick={() => { recalcAmounts(); }} className="px-4 py-2 rounded-md border">Recalculate</button>
                </div>
              </div>
            </div>

          </section>
        </main>

        <footer className="mt-6 text-sm text-slate-500">@Manik</footer>
      </div>
    </div>
  );
}
