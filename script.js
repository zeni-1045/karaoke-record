// =========================
// 画面切り替え
// =========================

function hideAllScreens() {

    document.getElementById("home-screen").classList.add("hidden");
    document.getElementById("record-screen").classList.add("hidden");
    document.getElementById("search-menu-screen").classList.add("hidden");
    document.getElementById("song-search-screen").classList.add("hidden");
    document.getElementById("artist-search-screen").classList.add("hidden");
    document.getElementById("song-list-screen").classList.add("hidden");
    document.getElementById("detail-screen").classList.add("hidden");
    document.getElementById("stats-screen").classList.add("hidden");

}


function showHomeScreen() {

    hideAllScreens();

    document.getElementById("home-screen").classList.remove("hidden");

}


function showRecordScreen() {

    hideAllScreens();

    document.getElementById("record-screen").classList.remove("hidden");

    document.getElementById("date").value =
        new Date().toISOString().split("T")[0];

    document.getElementById("message").textContent = "";

    document.getElementById("song-suggestions").innerHTML = "";

}


function showSearchMenu() {

    hideAllScreens();

    document.getElementById("search-menu-screen").classList.remove("hidden");

}


// =========================
// 曲名検索
// =========================

function showSongSearchScreen() {

    hideAllScreens();

    document.getElementById("song-search-screen").classList.remove("hidden");

    document.getElementById("search-input").value = "";

    searchSongs();

}


// =========================
// アーティスト検索
// =========================

let artistSortOrder = "desc";


function showArtistSearchScreen() {

    hideAllScreens();

    document.getElementById("artist-search-screen").classList.remove("hidden");

    document.getElementById("artist-search-input").value = "";

    artistSortOrder = "desc";

    updateArtistSortButtons();

    searchByArtist();

}


function setArtistSort(order) {

    artistSortOrder = order;

    updateArtistSortButtons();

    searchByArtist();

}


function updateArtistSortButtons() {

    const descButton =
        document.getElementById("artist-sort-desc");

    const ascButton =
        document.getElementById("artist-sort-asc");


    descButton.classList.remove("active-sort");
    ascButton.classList.remove("active-sort");


    if (artistSortOrder === "desc") {

        descButton.classList.add("active-sort");

    } else {

        ascButton.classList.add("active-sort");

    }

}


// =========================
// 登録曲一覧
// =========================

function showSongListScreen() {

    hideAllScreens();

    document.getElementById("song-list-screen").classList.remove("hidden");

    showSongListByMachine("DAM");

}


function showSongListByMachine(machine) {

    const damButton =
        document.getElementById("list-dam-button");

    const joyButton =
        document.getElementById("list-joy-button");


    damButton.classList.remove("active-machine");
    joyButton.classList.remove("active-machine");


    if (machine === "DAM") {

        damButton.classList.add("active-machine");

    } else {

        joyButton.classList.add("active-machine");

    }


    const records = getRecords();

    const songs = {};


    records.forEach(function(record) {

        if (record.machine !== machine) {
            return;
        }


        const key =
            record.songTitle +
            "|" +
            record.artist;


        if (!songs[key]) {

            songs[key] = {

                songTitle: record.songTitle,
                artist: record.artist,
                records: []

            };

        }


        songs[key].records.push(record);

    });


    const songArray =
        Object.values(songs);


    songArray.sort(function(a, b) {

        const bestA =
            Math.max(
                ...a.records.map(function(record) {
                    return record.score;
                })
            );


        const bestB =
            Math.max(
                ...b.records.map(function(record) {
                    return record.score;
                })
            );


        return bestB - bestA;

    });


    const list =
        document.getElementById(
            "registered-song-list"
        );


    list.innerHTML = "";


    if (songArray.length === 0) {

        list.innerHTML = `

            <div class="no-result">

                ${machine}の登録曲はまだありません🎤

            </div>

        `;

        return;

    }


    songArray.forEach(function(song) {

        const scores =
            song.records.map(function(record) {
                return record.score;
            });


        const bestScore =
            Math.max(...scores);


        const total =
            scores.reduce(function(sum, score) {
                return sum + score;
            }, 0);


        const average =
            total / scores.length;


        const card =
            document.createElement("div");


        card.className = "song-card";


        card.innerHTML = `

            <div class="song-title">
                ${song.songTitle}
            </div>

            <div class="artist-name">
                ${song.artist}
            </div>


            <div class="song-info">

                <span class="machine-info">
                    🏆 最高 ${bestScore.toFixed(3)}点
                </span>

                <span class="best-score">
                    平均 ${average.toFixed(3)}点
                </span>

            </div>


            <div class="song-info">

                <span class="machine-info">
                    🎤 ${song.records.length}回
                </span>

                <span class="best-score">
                    詳細を見る →
                </span>

            </div>

        `;


        card.addEventListener(
            "click",
            function() {

                showSongDetail(
                    encodeURIComponent(song.songTitle),
                    encodeURIComponent(song.artist)
                );

            }
        );


        list.appendChild(card);

    });

}


// =========================
// データ取得
// =========================

function getRecords() {

    return JSON.parse(
        localStorage.getItem("karaokeRecords")
    ) || [];

}


// =========================
// 曲名サジェスト
// =========================

function showSongSuggestions() {

    const input =
        document.getElementById(
            "song-title"
        ).value.trim();


    const suggestionBox =
        document.getElementById(
            "song-suggestions"
        );


    suggestionBox.innerHTML = "";


    if (input === "") {
        return;
    }


    const records = getRecords();

    const songs = {};


    records.forEach(function(record) {

        const key =
            record.songTitle +
            "|" +
            record.artist;


        if (!songs[key]) {

            songs[key] = {

                songTitle: record.songTitle,
                artist: record.artist,
                records: []

            };

        }


        songs[key].records.push(record);

    });


    const results =
        Object.values(songs).filter(function(song) {

            const keyword =
                input.toLowerCase();


            return (
                song.songTitle.toLowerCase().includes(keyword) ||
                song.artist.toLowerCase().includes(keyword)
            );

        });


    results.slice(0, 5).forEach(function(song) {

        const item =
            document.createElement("div");


        item.className =
            "suggestion-item";


        item.innerHTML = `

            <div class="suggestion-title">
                ${song.songTitle}
            </div>

            <div class="suggestion-artist">
                ${song.artist}
            </div>

        `;


        item.addEventListener(
            "click",
            function() {

                selectSong(
                    song.songTitle,
                    song.artist
                );

            }
        );


        suggestionBox.appendChild(item);

    });

}


// =========================
// サジェスト選択
// =========================

function selectSong(songTitle, artist) {

    document.getElementById("song-title").value =
        songTitle;


    document.getElementById("artist").value =
        artist;


    document.getElementById(
        "song-suggestions"
    ).innerHTML = "";


    showPreviousSongInfo(
        songTitle,
        artist
    );

}


// =========================
// 過去の記録表示
// =========================

function showPreviousSongInfo(
    songTitle,
    artist
) {

    const records =
        getRecords();


    const songRecords =
        records.filter(function(record) {

            return record.songTitle === songTitle &&
                   record.artist === artist;

        });


    if (songRecords.length === 0) {
        return;
    }


    let message = "";


    ["DAM", "JOYSOUND"].forEach(function(machine) {

        const machineRecords =
            songRecords.filter(function(record) {

                return record.machine === machine;

            });


        if (machineRecords.length === 0) {
            return;
        }


        const best =
            Math.max(
                ...machineRecords.map(function(record) {
                    return record.score;
                })
            );


        const latest =
            machineRecords
                .slice()
                .sort(function(a, b) {
                    return b.date.localeCompare(a.date);
                })[0];


        if (message !== "") {
            message += "<br>";
        }


        message +=
            "🎤 " +
            machine +
            "　前回 " +
            latest.score.toFixed(3) +
            "点 / 🏆 " +
            best.toFixed(3) +
            "点";

    });


    document.getElementById(
        "message"
    ).innerHTML = message;

}


// =========================
// 記録保存
// =========================

function saveRecord() {

    const songTitle =
        document.getElementById(
            "song-title"
        ).value.trim();


    const artist =
        document.getElementById(
            "artist"
        ).value.trim();


    const machine =
        document.getElementById(
            "machine"
        ).value;


    const score =
        Number(
            document.getElementById(
                "score"
            ).value
        );


    const date =
        document.getElementById(
            "date"
        ).value;


    if (
        !songTitle ||
        !artist ||
        !score ||
        !date
    ) {

        document.getElementById(
            "message"
        ).textContent =
            "⚠️ 入力されていない項目があります";

        return;

    }


    let records = getRecords();


    const previousRecords =
        records.filter(function(record) {

            return record.songTitle === songTitle &&
                   record.artist === artist &&
                   record.machine === machine;

        });


    let previousBest = null;


    if (previousRecords.length > 0) {

        previousBest =
            Math.max(
                ...previousRecords.map(function(record) {
                    return record.score;
                })
            );

    }


    // 新しい記録にはIDを付ける
    const record = {

        id:
            Date.now().toString() +
            Math.random().toString(36).substring(2),

        songTitle: songTitle,

        artist: artist,

        machine: machine,

        score: score,

        date: date

    };


    records.push(record);


    localStorage.setItem(
        "karaokeRecords",
        JSON.stringify(records)
    );


    if (previousBest === null) {

        document.getElementById(
            "message"
        ).innerHTML =

            "🎉 " +
            machine +
            "自己ベスト！<br>" +
            "🏆 " +
            score.toFixed(3) +
            "点";

    }

    else if (score > previousBest) {

        const difference =
            score - previousBest;


        document.getElementById(
            "message"
        ).innerHTML =

            "🎉 " +
            machine +
            "自己ベスト更新！<br>" +
            "🏆 " +
            score.toFixed(3) +
            "点<br>" +
            "前回より +" +
            difference.toFixed(3) +
            "点！";

    }

    else {

        document.getElementById(
            "message"
        ).innerHTML =

            "記録しました！<br>" +
            "今回：" +
            score.toFixed(3) +
            "点<br>" +
            "🏆 自己ベスト：" +
            previousBest.toFixed(3) +
            "点";

    }


    document.getElementById("song-title").value = "";
    document.getElementById("artist").value = "";
    document.getElementById("score").value = "";
    document.getElementById("song-suggestions").innerHTML = "";

}


// =========================
// 曲名検索
// =========================

function searchSongs() {

    const keyword =
        document.getElementById(
            "search-input"
        ).value.toLowerCase();


    const records = getRecords();

    const songs = {};


    records.forEach(function(record) {

        const key =
            record.songTitle +
            "|" +
            record.artist;


        if (!songs[key]) {

            songs[key] = {

                songTitle: record.songTitle,
                artist: record.artist,
                records: []

            };

        }


        songs[key].records.push(record);

    });


    const songList =
        document.getElementById("song-list");


    songList.innerHTML = "";


    let found = false;


    Object.values(songs).forEach(function(song) {

        const text =
            (
                song.songTitle +
                song.artist
            ).toLowerCase();


        if (!text.includes(keyword)) {
            return;
        }


        found = true;


        const card =
            document.createElement("div");


        card.className =
            "song-card";


        card.innerHTML = `

            <div class="song-title">
                ${song.songTitle}
            </div>

            <div class="artist-name">
                ${song.artist}
            </div>

            <div class="song-info">

                <span class="machine-info">
                    🎤 ${song.records.length}回
                </span>

                <span class="best-score">
                    詳細を見る →
                </span>

            </div>

        `;


        card.addEventListener(
            "click",
            function() {

                showSongDetail(
                    encodeURIComponent(song.songTitle),
                    encodeURIComponent(song.artist)
                );

            }
        );


        songList.appendChild(card);

    });


    if (!found) {

        songList.innerHTML = `

            <div class="no-result">
                🔎 曲が見つかりませんでした
            </div>

        `;

    }

}


// =========================
// アーティスト検索
// =========================

function searchByArtist() {

    const keyword =
        document.getElementById(
            "artist-search-input"
        ).value.toLowerCase();


    const records = getRecords();

    const songs = {};


    records.forEach(function(record) {

        const key =
            record.songTitle +
            "|" +
            record.artist;


        if (!songs[key]) {

            songs[key] = {

                songTitle: record.songTitle,
                artist: record.artist,
                records: []

            };

        }


        songs[key].records.push(record);

    });


    const filteredSongs =
        Object.values(songs).filter(function(song) {

            return song.artist
                .toLowerCase()
                .includes(keyword);

        });


    filteredSongs.sort(function(a, b) {

        const bestA =
            Math.max(
                ...a.records.map(function(record) {
                    return record.score;
                })
            );


        const bestB =
            Math.max(
                ...b.records.map(function(record) {
                    return record.score;
                })
            );


        if (artistSortOrder === "desc") {

            return bestB - bestA;

        }


        return bestA - bestB;

    });


    const list =
        document.getElementById(
            "artist-song-list"
        );


    list.innerHTML = "";


    if (filteredSongs.length === 0) {

        list.innerHTML = `

            <div class="no-result">
                🔎 曲が見つかりませんでした
            </div>

        `;

        return;

    }


    filteredSongs.forEach(function(song) {

        const bestScore =
            Math.max(
                ...song.records.map(function(record) {
                    return record.score;
                })
            );


        const card =
            document.createElement("div");


        card.className =
            "song-card";


        card.innerHTML = `

            <div class="song-title">
                ${song.songTitle}
            </div>

            <div class="artist-name">
                ${song.artist}
            </div>

            <div class="song-info">

                <span class="machine-info">
                    🏆 ${bestScore.toFixed(3)}点
                </span>

                <span class="best-score">
                    詳細を見る →
                </span>

            </div>

        `;


        card.addEventListener(
            "click",
            function() {

                showSongDetail(
                    encodeURIComponent(song.songTitle),
                    encodeURIComponent(song.artist)
                );

            }
        );


        list.appendChild(card);

    });

}


// =========================
// 曲詳細
// =========================

function showSongDetail(
    songTitle,
    artist
) {

    songTitle =
        decodeURIComponent(songTitle);


    artist =
        decodeURIComponent(artist);


    hideAllScreens();


    document.getElementById(
        "detail-screen"
    ).classList.remove("hidden");


    const records =
        getRecords();


    const songRecords =
        records.filter(function(record) {

            return record.songTitle === songTitle &&
                   record.artist === artist;

        });


    const damRecords =
        songRecords.filter(function(record) {

            return record.machine === "DAM";

        });


    const joyRecords =
        songRecords.filter(function(record) {

            return record.machine === "JOYSOUND";

        });


    let html = `

        <div class="detail-title">
            ${songTitle}
        </div>

        <div class="detail-artist">
            ${artist}
        </div>

    `;


    html += createMachineDetail(
        "🎤 DAM",
        damRecords,
        "dam-chart"
    );


    html += createMachineDetail(
        "🎤 JOYSOUND",
        joyRecords,
        "joy-chart"
    );


    document.getElementById(
        "detail-content"
    ).innerHTML = html;


    createChart(
        "dam-chart",
        damRecords,
        "DAM"
    );


    createChart(
        "joy-chart",
        joyRecords,
        "JOYSOUND"
    );

}


// =========================
// 機種別詳細
// =========================

function createMachineDetail(
    machineName,
    records,
    chartId
) {

    if (records.length === 0) {
        return "";
    }


    const scores =
        records.map(function(record) {
            return record.score;
        });


    const bestScore =
        Math.max(...scores);


    const average =
        scores.reduce(function(sum, score) {
            return sum + score;
        }, 0) / scores.length;


    // 新しい日付が上になるように並べる
    const sortedRecords =
        records
            .slice()
            .sort(function(a, b) {

                return b.date.localeCompare(a.date);

            });


    let historyHtml = "";


    sortedRecords.forEach(function(record, index) {

        let differenceHtml = "";


        if (index < sortedRecords.length - 1) {

            const previousScore =
                sortedRecords[index + 1].score;


            const difference =
                record.score - previousScore;


            if (difference > 0) {

                differenceHtml = `

                    <div class="history-difference score-up">
                        ⬆️ 前回より +${difference.toFixed(3)}点
                    </div>

                `;

            }

            else if (difference < 0) {

                differenceHtml = `

                    <div class="history-difference score-down">
                        ⬇️ 前回より ${difference.toFixed(3)}点
                    </div>

                `;

            }

            else {

                differenceHtml = `

                    <div class="history-difference score-same">
                        → 前回と同じ点数
                    </div>

                `;

            }

        }


        const bestMark =
            record.score === bestScore
                ? "🏆 "
                : "";


        historyHtml += `

            <div class="history-item">

                <div class="history-main">

                    <div class="history-date">
                        📅 ${record.date}
                    </div>


                    <div class="history-score">
                        ${bestMark}${record.score.toFixed(3)}点
                    </div>

                </div>


                ${differenceHtml}


                <div class="record-actions">

                    <button
                        class="edit-record-button"
                        onclick="editRecord('${record.id}')"
                    >
                        ✏️ 編集
                    </button>


                    <button
                        class="delete-record-button"
                        onclick="deleteRecord('${record.id}')"
                    >
                        🗑️ 削除
                    </button>

                </div>

            </div>

        `;

    });


    return `

        <div class="machine-card">

            <div class="machine-title">
                ${machineName}
            </div>


            <div class="stats-grid">

                <div class="stat-box">

                    <div class="stat-label">
                        最高点
                    </div>

                    <div class="stat-value">
                        🏆 ${bestScore.toFixed(3)}
                    </div>

                </div>


                <div class="stat-box">

                    <div class="stat-label">
                        平均点
                    </div>

                    <div class="stat-value">
                        ${average.toFixed(3)}
                    </div>

                </div>


                <div class="stat-box">

                    <div class="stat-label">
                        歌唱回数
                    </div>

                    <div class="stat-value">
                        ${records.length}回
                    </div>

                </div>

            </div>


            <div class="chart-container">

                <div class="chart-title">
                    📈 点数の推移
                </div>

                <canvas id="${chartId}"></canvas>

            </div>


            <div class="history-title">
                📜 歌唱履歴
            </div>


            ${historyHtml}

        </div>

    `;

}


// =========================
// 記録編集
// =========================

function editRecord(recordId) {

    const records =
        getRecords();


    const record =
        records.find(function(item) {

            return item.id === recordId;

        });


    if (!record) {

        alert("記録が見つかりませんでした。");

        return;

    }


    // 編集画面
    const overlay =
        document.createElement("div");

    overlay.className =
        "edit-overlay";


    overlay.innerHTML = `

        <div class="edit-box">

            <h2>✏️ 記録を編集</h2>


            <div class="edit-song-name">
                ${record.songTitle}
            </div>


            <div class="edit-artist-name">
                ${record.artist}
            </div>


            <label>
                点数
            </label>

            <input
                type="number"
                id="edit-score"
                value="${record.score}"
                step="0.001"
                min="0"
                max="100"
            >


            <label>
                歌った日
            </label>

            <input
                type="date"
                id="edit-date"
                value="${record.date}"
            >


            <div class="edit-buttons">

                <button
                    id="edit-cancel-button"
                    class="edit-cancel-button"
                >
                    キャンセル
                </button>


                <button
                    id="edit-save-button"
                    class="edit-save-button"
                >
                    💾 保存
                </button>

            </div>

        </div>

    `;


    document.body.appendChild(overlay);


    // キャンセル
    document
        .getElementById("edit-cancel-button")
        .addEventListener(
            "click",
            function() {

                overlay.remove();

            }
        );


    // 保存
    document
        .getElementById("edit-save-button")
        .addEventListener(
            "click",
            function() {

                const newScore =
                    Number(
                        document.getElementById(
                            "edit-score"
                        ).value
                    );


                const newDate =
                    document.getElementById(
                        "edit-date"
                    ).value;


                if (
                    isNaN(newScore) ||
                    newScore <= 0 ||
                    newScore > 100
                ) {

                    alert(
                        "正しい点数を入力してください。"
                    );

                    return;

                }


                if (!newDate) {

                    alert(
                        "歌った日を選択してください。"
                    );

                    return;

                }


                record.score =
                    newScore;


                record.date =
                    newDate;


                localStorage.setItem(
                    "karaokeRecords",
                    JSON.stringify(records)
                );


                overlay.remove();


                alert(
                    "記録を編集しました！"
                );


                showSongDetail(
                    encodeURIComponent(
                        record.songTitle
                    ),
                    encodeURIComponent(
                        record.artist
                    )
                );

            }
        );

}


// =========================
// 記録削除
// =========================

function deleteRecord(recordId) {

    const records =
        getRecords();


    const record =
        records.find(function(item) {

            return item.id === recordId;

        });


    if (!record) {

        alert("記録が見つかりませんでした。");

        return;

    }


    const answer =
        confirm(

            "この記録を削除しますか？\n\n" +

            "曲名：" +
            record.songTitle +
            "\n" +

            "点数：" +
            record.score.toFixed(3) +
            "点\n" +

            "日付：" +
            record.date

        );


    if (!answer) {

        return;

    }


    const newRecords =
        records.filter(function(item) {

            return item.id !== recordId;

        });


    localStorage.setItem(
        "karaokeRecords",
        JSON.stringify(newRecords)
    );


    alert("記録を削除しました。");


    const remainingSongRecords =
        newRecords.filter(function(item) {

            return item.songTitle === record.songTitle &&
                   item.artist === record.artist;

        });


    if (remainingSongRecords.length === 0) {

        showSongListScreen();

        return;

    }


    showSongDetail(
        encodeURIComponent(record.songTitle),
        encodeURIComponent(record.artist)
    );

}


// =========================
// グラフ
// =========================

function createChart(
    chartId,
    records,
    machineName
) {

    if (records.length === 0) {
        return;
    }


    const sortedRecords =
        records
            .slice()
            .sort(function(a, b) {

                return a.date.localeCompare(b.date);

            });


    const labels =
        sortedRecords.map(function(record, index) {

            return (index + 1) + "回目";

        });


    const scores =
        sortedRecords.map(function(record) {

            return record.score;

        });


    const canvas =
        document.getElementById(chartId);


    if (!canvas) {
        return;
    }


    new Chart(
        canvas,
        {

            type: "line",

            data: {

                labels: labels,

                datasets: [

                    {

                        label: machineName,

                        data: scores,

                        tension: 0.3

                    }

                ]

            },

            options: {

                responsive: true,

                scales: {

                    y: {

                        beginAtZero: false

                    }

                }

            }

        }
    );

}


// =========================
// 成績画面
// =========================

function showStatsScreen() {

    hideAllScreens();

    document.getElementById(
        "stats-screen"
    ).classList.remove("hidden");

    createOverallStats();

}


function createOverallStats() {

    const records =
        getRecords();


    const statsContent =
        document.getElementById(
            "stats-content"
        );


    if (records.length === 0) {

        statsContent.innerHTML = `

            <div class="no-stats">

                まだ記録がありません🎤

            </div>

        `;

        return;

    }


    const allScores =
        records.map(function(record) {
            return record.score;
        });


    const overallBest =
        Math.max(...allScores);


    const overallAverage =
        allScores.reduce(function(sum, score) {
            return sum + score;
        }, 0) / allScores.length;


    const songKeys =
        new Set();


    records.forEach(function(record) {

        songKeys.add(
            record.songTitle +
            "|" +
            record.artist
        );

    });


    const overallBestRecord =
        records.find(function(record) {

            return record.score === overallBest;

        });


    let html = `

        <div class="stats-overview">

            <div class="overview-card">

                <div class="overview-label">
                    総合最高点
                </div>

                <div class="overview-value">
                    🏆 ${overallBest.toFixed(3)}
                </div>

            </div>


            <div class="overview-card">

                <div class="overview-label">
                    全体平均点
                </div>

                <div class="overview-value">
                    ${overallAverage.toFixed(3)}
                </div>

            </div>


            <div class="overview-card">

                <div class="overview-label">
                    歌った曲数
                </div>

                <div class="overview-value">
                    ${songKeys.size}曲
                </div>

            </div>


            <div class="overview-card">

                <div class="overview-label">
                    総歌唱回数
                </div>

                <div class="overview-value">
                    ${records.length}回
                </div>

            </div>

        </div>


        <div class="section-title">
            🏆 総合最高点の曲
        </div>


        <div class="best-song-card">

            <div class="best-song-title">
                ${overallBestRecord.songTitle}
            </div>

            <div>
                ${overallBestRecord.artist}
            </div>

            <div class="best-song-score">
                ${overallBest.toFixed(3)}点
            </div>

            <div>
                🎤 ${overallBestRecord.machine}
            </div>

        </div>

    `;


    html += createMachineStats(
        "🎤 DAM",
        records.filter(function(record) {
            return record.machine === "DAM";
        })
    );


    html += createMachineStats(
        "🎤 JOYSOUND",
        records.filter(function(record) {
            return record.machine === "JOYSOUND";
        })
    );


    statsContent.innerHTML =
        html;

}


// =========================
// 機種別成績
// =========================

function createMachineStats(
    machineName,
    records
) {

    if (records.length === 0) {
        return "";
    }


    const scores =
        records.map(function(record) {
            return record.score;
        });


    const bestScore =
        Math.max(...scores);


    const average =
        scores.reduce(function(sum, score) {
            return sum + score;
        }, 0) / scores.length;


    const bestRecord =
        records.find(function(record) {
            return record.score === bestScore;
        });


    return `

        <div class="section-title">
            ${machineName}
        </div>


        <div class="stats-machine-card">

            <div class="stats-grid">

                <div class="stat-box">

                    <div class="stat-label">
                        最高点
                    </div>

                    <div class="stat-value">
                        🏆 ${bestScore.toFixed(3)}
                    </div>

                </div>


                <div class="stat-box">

                    <div class="stat-label">
                        平均点
                    </div>

                    <div class="stat-value">
                        ${average.toFixed(3)}
                    </div>

                </div>


                <div class="stat-box">

                    <div class="stat-label">
                        歌唱回数
                    </div>

                    <div class="stat-value">
                        ${records.length}回
                    </div>

                </div>

            </div>


            <div class="best-song-card">

                <div class="best-song-title">
                    🏆 最高点の曲
                </div>

                <div>
                    ${bestRecord.songTitle}
                </div>

                <div>
                    ${bestRecord.artist}
                </div>

                <div class="best-song-score">
                    ${bestScore.toFixed(3)}点
                </div>

            </div>

        </div>

    `;

}


// =========================
// 既存データにIDを付ける処理
// =========================

function addIdsToOldRecords() {

    let records =
        JSON.parse(
            localStorage.getItem("karaokeRecords")
        ) || [];


    let changed = false;


    records.forEach(function(record) {

        // IDがない古い記録だけにIDを付ける
        if (!record.id) {

            record.id =
                "old-" +
                Date.now().toString() +
                "-" +
                Math.random().toString(36).substring(2);

            changed = true;

        }

    });


    // IDを追加した場合だけ保存
    if (changed) {

        localStorage.setItem(
            "karaokeRecords",
            JSON.stringify(records)
        );

    }

}


// =========================
// アプリ起動時に実行
// =========================

addIdsToOldRecords();