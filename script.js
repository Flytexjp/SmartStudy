var questions = [];

function loadCSV() {

var csvFile =
document.getElementById('csvSelect').value;

fetch(csvFile)


.then(function(response) {

    if(!response.ok) {

        document.getElementById('question')
        .textContent =
        'questions.csv が見つかりません';

        return '';
    }

    return response.text();

})


    .then(function(text) {

        var lines = text.split('\n');

        for(var i = 0; i < lines.length; i++) {

            var line = lines[i].trim();

            if(line === '') {
                continue;
            }

            var parts = line.split(',');

            if(parts.length >= 2) {

questions.push({

    question: parts[0].trim(),

    answer: parts[1].trim(),

    image:
    parts.length >= 3
    ? parts[2].trim()
    : ''

});
            }
        }

if(questions.length === 0) {

    document.getElementById('question')
    .textContent =
    '問題0件';

    return;
}

sessionStart = new Date();

showQuestion();

updateScore();

    })

    .catch(function(error) {

        document.getElementById('question')
        .textContent =
        'CSV読込失敗';
    });
}

var index = 0;

var score = 0;
var total = 0;

var bestScore = 0;
var weakData = {};
var historyData = [];


function saveSessionHistory() {

    var d = new Date();

    var stamp =

        d.getFullYear()
        + '/'
        + (d.getMonth()+1)
        + '/'
        + d.getDate()
        + ' '
        + d.getHours()
        + ':'
        + ('0'+d.getMinutes()).slice(-2);

    var rate =
    Math.round(score / total * 100);

    var subject =

    document.getElementById(
        'csvSelect'
    ).options[
        document.getElementById(
            'csvSelect'
        ).selectedIndex
    ].text;

    historyData.unshift(

        stamp
        + ' | '
        + subject
        + ' | '
        + score
        + '/'
        + total
        + ' | '
        + rate
        + '%'
    );

    if(historyData.length > 20) {

        historyData.pop();
    }

    localStorage.setItem(
        'historyData',
        JSON.stringify(historyData)
    );

    document.getElementById(
        'history'
    ).innerHTML =
    historyData.join('<br>');
}

function updateWeakRanking() {

    var arr = [];

    for(var key in weakData) {

        arr.push({
            q: key,
            count: weakData[key]
        });
    }

    arr.sort(function(a,b){

        return b.count - a.count;

    });

    var html = '';

    for(
        var i = 0;
        i < Math.min(10, arr.length);
        i++
    ){

        html +=

        (i + 1)
        + '位 '
        + arr[i].q
        + ' ('
        + arr[i].count
        + '回)<br>';
    }

    document.getElementById('weak')
    .innerHTML = html;
}

var weakData = {};
var reviewMode = false;

var weakMode = false;
var weakQuestions = [];
var weakIndex = 0;


var sessionStart = null;
var wrongQuestions = [];
var sessionFinished = false;

var reviewIndex = 0;


function shuffleQuestions() {

    for(var i = questions.length - 1; i > 0; i--) {

        var j = Math.floor(Math.random() * (i + 1));

        var temp = questions[i];

        questions[i] = questions[j];

        questions[j] = temp;
    }
}

function showQuestion() {

    document.getElementById('question').textContent =
    questions[index].question;

    var img =
    document.getElementById('questionImage');

    if(questions[index].image) {

        img.src =
        'images/' +
        questions[index].image;

        img.style.display = 'block';

    } else {

        img.style.display = 'none';
    }

    document.getElementById('answer').value = '';

    document.getElementById('result').textContent = '';
}

function checkAnswer() {

    if(sessionFinished) return;

    var user =
    document.getElementById('answer').value;

    total++;
var answers =
questions[index].answer.split('|');

var correct = false;

for(var i=0;i<answers.length;i++){

    if(
        user.toLowerCase() ===
        answers[i].trim().toLowerCase()
    ){
        correct = true;
    }
}

if(correct)
   

 {

        score++;

        document.getElementById('result').textContent =
        '⭕ 正解';

    } else {

        document.getElementById('result').textContent =
        '❌ 正解: ' +
        questions[index].answer;

        wrongQuestions.push(index);

        var q = questions[index].question;

        if(!weakData[q]) {

            weakData[q] = 0;
        }

        weakData[q]++;

updateWeakRanking();

localStorage.setItem(
    'weakData',
    JSON.stringify(weakData)
);


    }

updateScore();

}


function finishSession() {

    sessionFinished = true;

    var end = new Date();

    var minutes = Math.floor(
        (end - sessionStart) / 60000
    );

    var rate = Math.round(
        score / total * 100
    );

var subject =

document.getElementById(
    'csvSelect'
).options[
    document.getElementById(
        'csvSelect'
    ).selectedIndex
].text;

document.getElementById('summary').innerHTML =

    '<b>学習完了</b><br><br>' +

    '科目：' + subject + '<br>' +

    '正解数：' +
    score +
    '/' +
    total +
    '<br>' +

    '正答率：' +
    rate +
    '%<br>' +

    '学習時間：' +
    minutes +
    '分';

if(wrongQuestions.length > 0){

    document.getElementById('summary')
    .innerHTML +=

    '<br><br>' +

    'ミス問題：' +

    wrongQuestions.length +

    '問<br><br>' +

    '<button onclick="startReview()">' +

    'ミス問題復習スタート' +

    '</button>';
}

if(wrongQuestions.length > 0){

    document.getElementById('summary')
    .innerHTML +=

    '<br>' +

    '↓ ミス問題復習ボタンで再挑戦できます';
}

    saveSessionHistory();
}


function nextQuestion() {

    if(sessionFinished) {
        return;
    }

    if(weakMode){

        weakIndex++;

        if(weakIndex >= weakQuestions.length){

            alert('苦手問題特訓完了');

            weakMode = false;

            return;
        }

        index =
        weakQuestions[weakIndex];

        showQuestion();

        return;
    }


if(reviewMode) {

    reviewIndex++;

    if(reviewIndex >= wrongQuestions.length){

        alert('ミス問題復習完了');

        reviewMode = false;

        return;
    }

    index =
    wrongQuestions[reviewIndex];
}


else {

        index++;

        if(index >= questions.length) {

            finishSession();

            return;
        }
    }

    showQuestion();
}

function startReview(){

    if(wrongQuestions.length === 0){
        alert('ミス問題がありません');
        return;
    }

    reviewMode = true;
    wrongQuestions = [...new Set(wrongQuestions)];

    reviewIndex = 0;

    index = wrongQuestions[0];

    sessionFinished = false;

    document.getElementById('summary')
    .innerHTML =

    '<b>ミス問題復習中</b>';

    showQuestion();
}

function startWeakMode(){

    weakQuestions = [];

    for(var i=0;i<questions.length;i++){

        var q = questions[i].question;

        if(weakData[q]){

            weakQuestions.push(i);
        }
    }

    if(weakQuestions.length === 0){

        alert('苦手問題なし');

        weakMode = false;

        return;
    }

    weakMode = true;
    weakIndex = 0;

    index =
    weakQuestions[0];

    showQuestion();
}


function updateScore() {

    var rate = 0;

    if(total > 0) {

        rate = Math.round(score / total * 100);
    }

    document.getElementById('score').textContent =

        (index + 1)
        + ' / '
        + questions.length
        + ' 正解率: '
        + rate
        + '%';
}



window.onload = function() {

var saved =

localStorage.getItem('historyData');

if(saved) {

    historyData =
    JSON.parse(saved);

    document.getElementById('history')
    .innerHTML =
    historyData.join('<br>');
}

var weakSaved =
localStorage.getItem('weakData');

if(weakSaved){
    try{
        weakData = JSON.parse(weakSaved);
        updateWeakRanking();
    }catch(e){}
}

    document.getElementById('checkBtn')
    .addEventListener('click', checkAnswer);

    document.getElementById('nextBtn')
    .addEventListener('click', nextQuestion);

document.getElementById('reviewBtn')
.addEventListener('click', function() {

    startReview();

});

document.getElementById('weakBtn')
.addEventListener(
'click',
startWeakMode
);

    document.getElementById('answer')
    .addEventListener('keypress', function(e) {

        if(e.key === 'Enter') {

            checkAnswer();
        }
    });
document.getElementById('changeCsvBtn')
.addEventListener('click', function() {

questions = [];

index = 0;
score = 0;
total = 0;

document.getElementById(
    'summary'
).innerHTML = '';


wrongQuestions = [];
sessionFinished = false;
reviewMode = false;

loadCSV();


});

document.getElementById('questionImage')
.addEventListener('click', function() {

    window.open(this.src);
});

    loadCSV();

};