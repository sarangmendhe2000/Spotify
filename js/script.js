console.log("Lets write script for Spotify ");
let currentSong = new Audio();
let songs;
let currFolder;
let presentSongVolume = 1;
let currentTrack = null;

function MinutesToSeconds(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  if (isNaN(seconds) || seconds < 0) {
    return "00:00";
  }
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

async function getsongs(folder) {
  currFolder = folder;
  let a = await fetch(`http://127.0.0.1:5500/${folder}/`);
  let response = await a.text();
  // console.log("Response is - " , response);

  let div = document.createElement("div");
  div.innerHTML = response;
  let as = div.getElementsByTagName("a");
  console.log(as);

  songs = [];

  for (let i = 0; i < as.length; i++) {
    const element = as[i];

    if (element.href.endsWith(".mp3")) {
      songs.push(element.href.split(`/${folder}/`)[1]);
    }
  }

  // Show all the songs in the Playlist

  let songUl = document
    .querySelector(".songList")
    .getElementsByTagName("ul")[0];

  songUl.innerHTML = "";

  for (const song of songs) {
    songUl.innerHTML =
      songUl.innerHTML +
      `<li> 
        
          <i class="musicIcon fa-solid fa-music"></i>
                <div class="songInfo">
                  <div class="songName">${song.replaceAll("%20", " ")}</div>
                  
                  
                </div>
                <div class="playNow">
                     Play Now
                
                </div>
                <i class= "playNowBtn fa-solid fa-play"></i>

        </li>`;
  }

  // Attach an event listner to each song

  Array.from(
    document.querySelector(".songList").getElementsByTagName("li")
  ).forEach((e) => {
    e.addEventListener("click", (element) => {
      console.log(e.querySelector(".songInfo").firstElementChild.innerHTML);
      playMusic(e.querySelector(".songInfo").firstElementChild.innerHTML);
    });
  });

  return songs;
}

  async function playMusic(track) {
  if (currentTrack !== track) {
    currentTrack = track;
    currentSong.src = `/${currFolder}/${track}`;

    try {
      await currentSong.play();
      updateAllPlayIcons(true, track);
    } catch (err) {
      console.error("Error playing audio:", err.name);
    }
  } else {
    if (currentSong.paused) {
      try {
        await currentSong.play();
        updateAllPlayIcons(true, track);
      } catch (err) {
        console.error("Error playing audio:", err.name);
      }
    } else {
      currentSong.pause();
      updateAllPlayIcons(false, track);
    }
  }

  document.querySelector(".songinfo").innerHTML = decodeURI(track);
  document.querySelector(".songTime").innerHTML = "00:00 / 00:00";
}


  //Update all play icons

  // const playIcon = document.querySelector(".play i , play-circle")
  // function updateAllPlayIcons(isPlaying)
  // {
  //   playIcon.forEach(button =>{
  //     const icons = button.querySelector("i");

  //       if(isPlaying)
  //       {
  //         icons.classList.remove("fa-play");
  //         icons.classList.add("fa-pause");
  //       }
  //       else
  //       {
  //         icons.classList.remove("fa-pause");
  //         icons.classList.add("fa-play");
  //       }
  //   })
  // }

  // playIcon.classList.remove("fa-play");
  // playIcon.classList.add("fa-pause");








function updateAllPlayIcons(isPlaying, track) {
  // Update icons in the card container (main grid/cards)
  document.querySelectorAll(".play-circle i").forEach((icon) => {
    icon.classList.remove("fa-play", "fa-pause");
    icon.classList.add(isPlaying ? "fa-pause" : "fa-play");
  });

  // Update icons in the .songList
  document.querySelectorAll(".songList ul li").forEach((li) => {
    
    const songName = li.querySelector(".songName")?.innerText.trim();
    console.log(li.querySelector(".songName")?.innerText.trim());
    const icon = li.querySelector(".playNowBtn");

    if (icon && songName) {
      if (songName === track) {
        icon.classList.remove("fa-play", "fa-pause");
        icon.classList.add(isPlaying ? "fa-pause" : "fa-play");
      } else {
        icon.classList.remove("fa-pause");
        icon.classList.add("fa-play");
      }
    }
  });

      // 🟢 2. Update all card grid play icons
//   document.querySelectorAll(".card").forEach((card) => {
//     const cardTrack = card.querySelector("h3")?.innerText.trim();
//     const icon = card.querySelector(".play i");

//     if (icon && cardTrack) {
//       if (cardTrack === track) {
//         icon.classList.remove("fa-play", "fa-pause");
//         icon.classList.add(isPlaying ? "fa-pause" : "fa-play");
//       } else {
//         icon.classList.remove("fa-pause");
//         icon.classList.add("fa-play");
//       }
//     }

//   });
}


async function displayAlbums() {
  let a = await fetch(`http://127.0.0.1:5500/songs/`);
  let response = await a.text();
  let div = document.createElement("div");
  div.innerHTML = response;
  console.log(div);
  let anchors = div.getElementsByTagName("a");
  let cardContainer = document.querySelector(".cardContainer");
  let array = Array.from(anchors);
  for (let i = 0; i < array.length; i++) {
    const e = array[i];
    if (e.href.includes("songs/")) {
      // console.log(e.href)
      // console.log(e.href.split("/").slice(-1)[0])

      let folder = e.href.split("/").slice(-1)[0];


      
      //Get the metadata of the folder

      let a = await fetch(`http://127.0.0.1:5500/Songs/${folder}/info.json`);
      let response = await a.json();
      // console.log(response);

      cardContainer.innerHTML =
        cardContainer.innerHTML +
        `<div data-folder="${folder}" class="card ">
            <div class="play">
      


<i class="fa-solid fa-play"></i>
  </svg>
</div>
            <img src="/songs/${folder}/cover.jpg" alt="">
            <h3>${response.title}</h3>
            <p>${response.description}</p> 
          </div>
`;
    }
  }

  // Load the songs when card is clicked

  Array.from(document.getElementsByClassName("card")).forEach((e) => {
    e.addEventListener("click", async (item) => {
      // console.log("item.currenttarget = " , item.currentTarget)
      songs = await getsongs(`songs/${item.currentTarget.dataset.folder}`);
      playMusic(songs[0]);
    });
  });
}

async function main() {
  // Get  the list of all the songs
  await getsongs("songs/horror");
  playMusic(songs[0], true);
  // console.log(songs);

  // Display all the albums on the page

  displayAlbums();

  // // play the first song

  // var audio = new Audio(songs[0]);
  // audio.play();

  //     audio.addEventListener("loadeddata", ()=>{
  //         console.log(audio.duration , audio.currentSrc , audio.currentTime)
  //     })

  // Attach an event listner to prev next and play

 document.addEventListener("click", (e) => {
  if (
    // e.target.matches(".play") ||
    e.target.matches(".playbutton")
  ) {
    // console.log(e.target.closest("li"))
    const li = e.target.closest("li");
    // console.log( e.target.closest(".card"))
    const card = e.target.closest(".card");

    if (li) {
      // 🟢 Handle li (song list)
      const track = li.querySelector(".songName")?.innerText.trim();
      if (track) playMusic(track);
    } else if (card) {
      // 🟢 Handle card (grid view)
      const track = card.querySelector("h3")?.innerText.trim(); // assuming <h3> has the track name
      if (track) playMusic(track);
    } else {
      // Fallback: toggle play/pause for current song
      if (currentSong.paused) {
        currentSong.play().then(() => {
          updateAllPlayIcons(true, currentTrack);
        }).catch((err) => {
          console.error("Play error:", err.name);
        });
      } else {
        currentSong.pause();
        updateAllPlayIcons(false, currentTrack);
      }
    }
  }
});



  //Listen for time update

  currentSong.addEventListener("timeupdate", () => {
    // console.log(currentSong.currentTime , currentSong.duration)

    document.querySelector(".songTime").innerHTML = `${MinutesToSeconds(
      currentSong.currentTime
    )} / ${MinutesToSeconds(currentSong.duration)}`;

    document.querySelector(".circle").style.left =
      (currentSong.currentTime / currentSong.duration) * 100 + "%";
  });

  // Add event listener to seekbaar

  document.querySelector(".seekbar").addEventListener("click", (e) => {
    console.log(e.offsetX);
    let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
    document.querySelector(".circle").style.left = percent + "%";

    currentSong.currentTime = (currentSong.duration * percent) / 100;
  });

  // Add an event listner to open hamburger

  document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".left").style.left = 0;
  });

  // Add an event listner for close button

  document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".left").style.left = "-100%";
  });

  //Add an event listner to the previous and next button

  document.querySelector(".prevbutton").addEventListener("click", () => {
    console.log("Previous is clicked");

    let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);

    if (index - 1 >= 0) {
      playMusic(songs[index - 1]);
    }
  });

  document.querySelector(".nextbutton").addEventListener("click", () => {
    console.log("Next is clicked");

    let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);

    if (index + 1 < songs.length) {
      playMusic(songs[index + 1]);
    }
  });

  // Event listener for volume change
  document
    .querySelector(".range")
    .getElementsByTagName("input")[0]
    .addEventListener("change", (e) => {
      let volumeValue = parseInt(e.target.value) / 100;
      console.log("Volume set to:", volumeValue);
      currentSong.volume = volumeValue;
      presentSongVolume = volumeValue; // Save the new value
    });

  // Mute/Unmute toggle
  document
    .querySelector(".volume-control > i")
    .addEventListener("click", (e) => {
      const icon = e.target;

      if (icon.classList.contains("fa-volume-high")) {
        icon.classList.remove("fa-volume-high");
        icon.classList.add("fa-volume-xmark");
        currentSong.volume = 0;
        document
          .querySelector(".range")
          .getElementsByTagName("input")[0].value = 0;
      } else {
        icon.classList.remove("fa-volume-xmark");
        icon.classList.add("fa-volume-high");
        // console.log("value is" ,presentSongVolume)
        currentSong.volume = presentSongVolume;
        document
          .querySelector(".range")
          .getElementsByTagName("input")[0].value = presentSongVolume * 100;
      }
    });
}
main();
