export interface SnippetOptions {
  pixelId: string;
  cdnUrl?: string;
}

/**
 * Generates the JavaScript installation snippet for the pixel
 */
export function generateInstallSnippet(options: SnippetOptions): string {
  const { pixelId, cdnUrl = 'https://cdn.fluxo.app/pixel' } = options;

  return `<!-- Fluxo Pixel -->
<script>
(function(w,d,s,l,i){
  w[l]=w[l]||[];
  w[l].push({'fluxo.start': new Date().getTime(), event:'fluxo.js'});
  var f=d.getElementsByTagName(s)[0],
      j=d.createElement(s);
  j.async=true;
  j.src='${cdnUrl}/fp.js?id='+i;
  f.parentNode.insertBefore(j,f);
})(window,document,'script','fluxoLayer','${pixelId}');
</script>
<!-- End Fluxo Pixel -->`;
}
