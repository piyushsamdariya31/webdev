let workouts = JSON.parse(localStorage.getItem("workouts")) || [];
let meals = JSON.parse(localStorage.getItem("meals")) || [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

/* ---------------- CALORIE CALCULATION ---------------- */

function calculateCalories(duration, intensity) {

let rate = 5;

if (intensity === "Medium") rate = 8;
if (intensity === "High") rate = 12;

return duration * rate;

}

/* ---------------- SAVE WORKOUT ---------------- */

function saveWorkout() {

let exercise = document.getElementById("exercise")?.value.trim();
let muscle = document.getElementById("muscle")?.value;
let sets = document.getElementById("sets")?.value;
let reps = document.getElementById("reps")?.value;
let duration = parseInt(document.getElementById("duration")?.value);
let intensity = document.getElementById("intensity")?.value;
let date = document.getElementById("workoutDate")?.value;

if (!exercise || !sets || !reps || !duration || !date) {
alert("Please fill all fields");
return;
}

let calories = calculateCalories(duration, intensity);

let workout = {
exercise,
muscle,
sets,
reps,
duration,
intensity,
calories,
date
};

workouts.push(workout);

localStorage.setItem("workouts", JSON.stringify(workouts));

updateWorkoutUI();
updateDashboard();
loadDashboardCharts();
updateGoals();

alert("Workout logged successfully");

}

/* ---------------- UPDATE WORKOUT PAGE ---------------- */

function updateWorkoutUI() {

let list = document.getElementById("workoutList");

if (!list) return;

list.innerHTML = "";

let totalMinutes = 0;
let totalCalories = 0;

workouts.forEach(w => {

let li = document.createElement("li");

li.innerText =
`${w.date} - ${w.exercise} (${w.muscle}) | ${w.sets}x${w.reps} | ${w.duration} mins`;

list.appendChild(li);

totalMinutes += w.duration;
totalCalories += w.calories;

});

if (document.getElementById("totalWorkouts"))
document.getElementById("totalWorkouts").innerText = workouts.length;

if (document.getElementById("totalMinutes"))
document.getElementById("totalMinutes").innerText = totalMinutes;

if (document.getElementById("totalCaloriesBurned"))
document.getElementById("totalCaloriesBurned").innerText = totalCalories;

}

/* ---------------- DASHBOARD STATS ---------------- */

function updateDashboard() {

if (!document.getElementById("dashWorkouts")) return;

let totalMinutes = 0;
let totalCalories = 0;
let muscleCount = {};

workouts.forEach(w => {

totalMinutes += w.duration;
totalCalories += w.calories;

muscleCount[w.muscle] = (muscleCount[w.muscle] || 0) + 1;

});

let topMuscle = "-";

if (Object.keys(muscleCount).length > 0) {

topMuscle = Object.keys(muscleCount).reduce((a, b) =>
muscleCount[a] > muscleCount[b] ? a : b
);

}

document.getElementById("dashWorkouts").innerText = workouts.length;
document.getElementById("dashMinutes").innerText = totalMinutes;
document.getElementById("dashCalories").innerText = totalCalories;
document.getElementById("topMuscle").innerText = topMuscle;

}

/* ---------------- DASHBOARD CHARTS ---------------- */

function loadDashboardCharts() {

if (!document.getElementById("workoutChart")) return;

let days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
let weekly = [0,0,0,0,0,0,0];

let muscleData = {};
let calories = [];

workouts.forEach(w => {

let d = new Date(w.date).getDay();
weekly[d] += 1;

muscleData[w.muscle] = (muscleData[w.muscle] || 0) + 1;

calories.push(w.calories);

});

new Chart(document.getElementById("workoutChart"),{
type:"bar",
data:{
labels:days,
datasets:[{
label:"Workouts",
data:weekly,
backgroundColor:"#00c853"
}]
}
});

new Chart(document.getElementById("muscleChart"),{
type:"pie",
data:{
labels:Object.keys(muscleData),
datasets:[{
data:Object.values(muscleData),
backgroundColor:[
"#00c853",
"#ff9800",
"#2196f3",
"#e91e63",
"#9c27b0",
"#ffc107"
]
}]
}
});

new Chart(document.getElementById("calorieChart"),{
type:"line",
data:{
labels:calories.map((_,i)=>i+1),
datasets:[{
label:"Calories Burned",
data:calories,
borderColor:"#00c853",
fill:false
}]
}
});

}

/* ---------------- GOALS SYSTEM ---------------- */

function saveGoal(){

let goal = document.getElementById("goalInput").value;

localStorage.setItem("weeklyGoal", goal);

updateGoals();

}

function updateGoals(){

let goal = parseInt(localStorage.getItem("weeklyGoal")) || 0;

let completed = workouts.length;

let percent = 0;

if(goal > 0){
percent = Math.min((completed/goal)*100,100);
}

let progressFill = document.getElementById("progressFill");
let progressText = document.getElementById("progressText");

if(progressFill){
progressFill.style.width = percent + "%";
}

if(progressText){
progressText.innerText = `${completed} / ${goal} workouts`;
}

calculateStreak(workouts);
showAchievements(workouts);

}

/* ---------------- STREAK SYSTEM ---------------- */

function calculateStreak(workouts){

if(!document.getElementById("currentStreak")) return;

let dates = workouts.map(w => w.date).sort();

let streak = 0;
let longest = 0;
let previous = null;

dates.forEach(d => {

let current = new Date(d);

if(previous){

let diff = (current - previous)/(1000*60*60*24);

if(diff === 1){
streak++;
}else{
streak = 1;
}

}else{
streak = 1;
}

if(streak > longest){
longest = streak;
}

previous = current;

});

document.getElementById("currentStreak").innerText = streak;
document.getElementById("longestStreak").innerText = longest;

}

/* ---------------- ACHIEVEMENTS ---------------- */

function showAchievements(workouts){

let list = document.getElementById("achievements");

if(!list) return;

list.innerHTML = "";

let achievements = [];

if(workouts.length >= 1) achievements.push("🏅 First Workout");
if(workouts.length >= 10) achievements.push("💪 10 Workouts Completed");
if(workouts.length >= 25) achievements.push("🔥 25 Workout Milestone");
if(workouts.length >= 50) achievements.push("🏆 50 Workouts Completed");

achievements.forEach(a => {

let li = document.createElement("li");

li.innerText = a;

list.appendChild(li);

});

}

/* ---------------- BMI ---------------- */

function calculateBMI(){

let height = document.getElementById("height")?.value/100;
let weight = document.getElementById("weight")?.value;

if(!height || !weight){
alert("Enter height and weight");
return;
}

let bmi = (weight/(height*height)).toFixed(2);

document.getElementById("bmiResult").innerText = bmi;

}

/* ---------------- WORKOUT PLANS ---------------- */

function generatePlan(){

let level = document.getElementById("level").value;

let planList = document.getElementById("planList");

planList.innerHTML="";

let plans = {
Beginner:["Push Ups","Squats","Plank"],
Intermediate:["Bench Press","Deadlift","Pull Ups"],
Advanced:["Heavy Squats","Weighted Pull Ups","HIIT"]
};

plans[level].forEach(ex => {

let li = document.createElement("li");

li.innerText = ex;

planList.appendChild(li);

});

}

/* ---------------- MEALS ---------------- */

function saveMeal(){

let meal = document.getElementById("meal")?.value.trim();
if(!meal) return;

let calories = parseInt(document.getElementById("calories").value);

meals.push({meal,calories});

localStorage.setItem("meals",JSON.stringify(meals));

let total = meals.reduce((sum,item)=>sum+item.calories,0);

document.getElementById("totalCalories").innerText = total;

}

/* ---------------- SHOPPING CART ---------------- */

function addToCart(name,price){

let existing = cart.find(item=>item.name===name);

if(existing){
existing.quantity+=1;
}else{
cart.push({name,price,quantity:1});
}

localStorage.setItem("cart",JSON.stringify(cart));

alert("Added to cart");

}

function removeItem(index){

cart.splice(index,1);

localStorage.setItem("cart",JSON.stringify(cart));

location.reload();

}

function checkout(){

localStorage.removeItem("cart");

alert("Order placed!");

window.location.href="thankyou.html";

}

/* ---------------- PAGE LOAD ---------------- */

window.onload=function(){

updateWorkoutUI();
updateDashboard();
loadDashboardCharts();
updateGoals();

let dateInput=document.getElementById("workoutDate");

if(dateInput){
dateInput.value=new Date().toISOString().split("T")[0];
}

};