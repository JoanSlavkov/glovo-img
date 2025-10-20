loadBtn.onclick = async () => { 
  const url = document.getElementById('menuUrl').value.trim();
  if (!url) return alert("Please enter a Glovo menu URL first!");

  const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
  results.innerHTML = `<p>⏳ Loading menu data...</p>`;

  try {
    const response = await fetch(proxyUrl);
    const html = await response.text();

    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    const dishes = [];

    // Iterate over all <h2> elements (dish names)
    doc.querySelectorAll("h2").forEach(h2El => {
      const name = h2El.textContent.trim() || "Unknown Dish";
      let src = null;

      // Look for any <img> in the closest container
      let container = h2El.closest(".ListItem_pintxo-list-item__ew0n6");
      if (container) {
        const img = container.querySelector("img");
        if (img) {
          // Check if this is a fallback image
          if (img.src.includes("productFallback.svg")) {
            src = "NO IMAGE FOUND";
          } else {
            src = img.src;
          }
        } else {
          src = "NO IMAGE FOUND";
        }
      } else {
        src = "NO IMAGE FOUND";
      }

      dishes.push({ name, src });
    });

    if (dishes.length === 0) {
      results.innerHTML = `<p>😕 No dishes found. Glovo might load them dynamically via JavaScript.</p>`;
      return;
    }

    const excelText = dishes.map(d => d.src.replace(/\n/g,'')).join('\n');

    results.innerHTML =
      `<h2>Found ${dishes.length} dishes:</h2>
       <textarea id="excelCopyArea" style="width:100%; height:200px;" readonly>${excelText}</textarea>
       <p>Click the URLs below to copy individually, or select all from the box above to paste into Excel:</p>` +
      dishes.map(d => `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1px solid #ddd; padding-bottom:5px;">
          <div style="display:flex; align-items:center; gap:10px; user-select:none; cursor:default;">
            ${d.src === "NO IMAGE FOUND" 
              ? `<div style="width:100px; height:100px; display:flex; align-items:center; justify-content:center; border:1px solid #ccc; border-radius:5px; font-size:12px; color:#666;">NO IMAGE FOUND</div>`
              : `<img src="${d.src}" alt="${d.name}" style="width:100px; height:auto; border-radius:5px;">`
            }
            <span style="font-weight:bold;">${d.name}</span>
          </div>
          <div style="color:blue; text-decoration:underline; cursor:pointer; max-width:400px; word-break:break-all; user-select:text;"
               onclick="navigator.clipboard.writeText('${d.src.replace(/\n/g,'')}')">
            ${d.src}
          </div>
        </div>
      `).join("");

  } catch (err) {
    console.error(err);
    results.innerHTML = `<p style="color:red;">⚠️ Failed to fetch the menu via proxy.</p>`;
  }
};
