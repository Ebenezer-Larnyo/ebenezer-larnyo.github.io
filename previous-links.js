const destinations = {
  "about": "about",
  "research": "research",
  "projects": "projects",
  "teaching": "teaching",
  "talks": "talks",
  "guest-lectures": "teaching",
  "mentees": "teaching",
  "campus": "talks",
  "screen-theory": "talks"
};
function openPreviousSection() {
  const key = location.hash.slice(1);
  if (Object.hasOwn(destinations, key)) location.replace("/" + destinations[key] + "/" + location.search + location.hash);
}
openPreviousSection();
window.addEventListener("hashchange", openPreviousSection);
