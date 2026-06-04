const user = JSON.parse(localStorage.getItem("currentGitHubUser"));

console.log(user);
if (user) {
    document.getElementById("settingsProfilePreview").src =
        user.avatar_url;
}
document.addEventListener("DOMContentLoaded", () => {
    const user = JSON.parse(localStorage.getItem("currentGitHubUser"));

if (user) {

    // Avatar
    document.getElementById("settingsProfilePreview").src =
        user.avatar_url;

    // Name
    document.getElementById("settingsProfileName").value =
        user.name || user.login;

    // Email
    document.getElementById("settingsProfileEmail").value =
        user.email || "";

    // Bio
    document.getElementById("settingsProfileBio").value =
        user.bio || "";
}
});
document.addEventListener("DOMContentLoaded", () => {

  const user = JSON.parse(
    localStorage.getItem("currentGitHubUser")
  );

  if (!user) return;

  const profileImage =
    document.getElementById("settingsProfilePreview");

  if (profileImage) {
    profileImage.src = user.avatar_url;
  }

});