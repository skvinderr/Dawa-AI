export function readLabel(file: File): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const frame = document.createElement("iframe");
    frame.hidden = true;
    frame.sandbox.add("allow-scripts");
    frame.src = "/strip-reader.html";
    const channel = new MessageChannel();
    const timer = window.setTimeout(() => finish(""), 60000);
    function finish(text: string) {
      window.clearTimeout(timer);
      frame.remove();
      channel.port1.close();
      const labels = text.split(/\r?\n/).map(line => line.trim().slice(0, 80))
        .filter(line => /[a-z]{3}/i.test(line));
      if (labels.length) resolve(labels.slice(0, 12));
      else reject(new Error("No label"));
    }
    channel.port1.onmessage = e => finish(typeof e.data === "string" ? e.data : "");
    frame.onload = () => frame.contentWindow?.postMessage(file, "*", [channel.port2]);
    frame.onerror = () => finish("");
    document.body.appendChild(frame);
  });
}
