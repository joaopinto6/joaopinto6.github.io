// Shows a Facebook video when someone asks for it, so Facebook doesn't see every visitor of the page.
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-facebook]');
  if (!button) return;
  const width = Math.floor(Math.min(560, button.parentElement.clientWidth));
  const video = Math.round((width * 314) / 560);
  const frame = document.createElement('iframe');
  frame.src = `https://www.facebook.com/plugins/video.php?${new URLSearchParams({ href: button.dataset.facebook, show_text: true, width, height: video, t: 0 })}`;
  frame.width = width;
  frame.height = video + (width < 450 ? 150 : 115); // the post's text and likes go under the video
  frame.title = button.dataset.title;
  frame.allow = 'autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share';
  frame.allowFullscreen = true;
  frame.className = 'facebook';
  button.replaceWith(frame);
});
