
const careers = [
    {
        id: "frontend",
        name: "Frontend Developer",
        interests: ["coding", "design"],
        description: "Creates attractive and interactive websites.",
        skills: ["HTML", "CSS", "JavaScript", "React", "Git", "Responsive Design"],
        project: "Build a responsive personal portfolio website."
    },
    {
        id: "backend",
        name: "Backend Developer",
        interests: ["coding", "data"],
        description: "Develops servers, APIs and database systems.",
        skills: ["JavaScript", "Node.js", "Express", "SQL", "API Design", "Git"],
        project: "Build a simple task management API."
    },
    {
        id: "data",
        name: "Data Analyst",
        interests: ["data", "coding"],
        description: "Analyzes information to discover useful insights.",
        skills: ["Excel", "SQL", "Python", "Statistics", "Data Cleaning", "Visualization"],
        project: "Analyze a student performance dataset."
    },
    {
        id: "uiux",
        name: "UI/UX Designer",
        interests: ["design"],
        description: "Designs user-friendly digital experiences.",
        skills: ["Figma", "Design Principles", "Wireframing", "Prototyping", "User Research", "Typography"],
        project: "Design a student study planner application."
    },
    {
        id: "cyber",
        name: "Cybersecurity Analyst",
        interests: ["security", "coding", "hardware"],
        description: "Protects computer systems and digital information.",
        skills: ["Networking Basics", "Linux", "Python", "Security Fundamentals", "Log Analysis", "Risk Assessment"],
        project: "Create a basic cybersecurity checklist."
    },
    {
        id: "ai",
        name: "AI / ML Engineer",
        interests: ["ai", "data", "coding"],
        description: "Develops intelligent applications using machine learning.",
        skills: ["Python", "Mathematics", "Statistics", "Data Handling", "Machine Learning", "Model Evaluation"],
        project: "Build a simple machine learning prediction model."
    },
    {
        id: "iot",
        name: "IoT Developer",
        interests: ["hardware", "coding", "ai"],
        description: "Develops smart connected devices and sensor systems.",
        skills: ["C / C++", "Electronics", "Sensors", "Microcontrollers", "Python", "IoT Communication"],
        project: "Create a basic temperature monitoring system."
    }
];

// APPLICATION DATA

let profile = JSON.parse(localStorage.getItem("pp_profile")) || null;
let recommendations = JSON.parse(localStorage.getItem("pp_recommendations")) || [];
let selectedCareer = localStorage.getItem("pp_selected") || "";
let completedTasks = JSON.parse(localStorage.getItem("pp_tasks")) || [];

// NAVIGATION

const pages = document.querySelectorAll(".page");
const navLinks = document.querySelectorAll(".nav-link");

function navigate(page) {
    pages.forEach(item => {
        item.classList.toggle("active", item.id === page);
    });

    navLinks.forEach(link => {
        link.classList.toggle("active", link.dataset.page === page);
    });

    const titles = {
        dashboard: "Dashboard",
        recommend: "Career Recommendation",
        skills: "Skill Gap Analysis",
        roadmap: "Learning Roadmap"
    };

    document.getElementById("pageTitle").textContent = titles[page];

    if (page === "skills") {
        renderCareerSelect();
        renderSkillAnalysis();
    }

    if (page === "roadmap") {
        renderRoadmap();
    }

    window.scrollTo(0, 0);
}

navLinks.forEach(link => {
    link.addEventListener("click", () => {
        navigate(link.dataset.page);
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        navigate(button.dataset.go);
    });
});

// HELPER FUNCTIONS

function saveData() {
    localStorage.setItem("pp_profile", JSON.stringify(profile));
    localStorage.setItem("pp_recommendations", JSON.stringify(recommendations));
    localStorage.setItem("pp_selected", selectedCareer);
    localStorage.setItem("pp_tasks", JSON.stringify(completedTasks));
}

function getSelectedCareer() {
    return careers.find(career => career.id === selectedCareer);
}

function getExistingSkills() {
    return profile ? profile.skills : [];
}

function normalize(skill) {
    const aliases = {
        "js": "javascript",
        "html5": "html",
        "css3": "css",
        "reactjs": "react",
        "nodejs": "node.js",
        "node": "node.js",
        "figma design": "figma",
        "c++": "c / c++",
        "c": "c / c++"
    };

    return aliases[skill.toLowerCase().trim()] ||
        skill.toLowerCase().trim();
}

function hasSkill(skill) {
    return getExistingSkills().some(existing => {
        return normalize(existing) === normalize(skill);
    });
}

// FEATURE 1: CAREER RECOMMENDATION

document.getElementById("profileForm")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const education = document.getElementById("education").value;
    const experience = document.getElementById("experience").value;

    const skills = document.getElementById("skillsInput")
        .value.split(",")
        .map(skill => skill.trim())
        .filter(Boolean);

    const interests = Array.from(
        document.querySelectorAll(".interest input:checked")
    ).map(input => input.value);

    const error = document.getElementById("formError");

    if (!education || !experience || interests.length === 0) {
        error.textContent =
            "Please select education, experience and at least one interest.";
        return;
    }

    error.textContent = "";

    profile = {
        education,
        experience,
        skills,
        interests
    };

    // Calculate career match scores

    recommendations = careers.map(career => {

        let score = 0;

        const interestMatches = career.interests.filter(interest =>
            interests.includes(interest)
        ).length;

        const skillMatches = career.skills.filter(skill =>
            hasSkill(skill)
        ).length;

        score += interestMatches * 25;

        score += Math.round(
            (skillMatches / career.skills.length) * 35
        );

        score += experience === "intermediate" ? 8 :
                 experience === "some" ? 5 : 3;

        score = Math.min(score, 98);

        return {
            ...career,
            score
        };

    }).sort((a, b) => b.score - a.score).slice(0, 3);

    selectedCareer = recommendations[0].id;

    completedTasks = [];

    saveData();

    renderRecommendations();
    renderDashboard();
});

// DISPLAY CAREER RESULTS

function renderRecommendations() {

    const results = document.getElementById("recommendResults");
    const placeholder = document.getElementById("recommendPlaceholder");

    placeholder.style.display = "none";

    results.innerHTML = "<h3 style='margin-bottom:15px'>Your Top 3 Matches</h3>";

    recommendations.forEach((career, index) => {

        const selected = selectedCareer === career.id;

        const card = document.createElement("div");

        card.className = "career-result" +
            (selected ? " selected" : "");

        card.innerHTML = `
            <div class="career-top">
                <div>
                    <h3>${index + 1}. ${career.name}</h3>
                    <p>${career.description}</p>
                </div>

                <div class="match">
                    ${career.score}%
                    <small>MATCH</small>
                </div>
            </div>

            <div class="skill-tags">
                ${career.skills.slice(0, 5).map(skill =>
                    `<span class="tag">${skill}</span>`
                ).join("")}
            </div>

            <button class="select-btn" data-select="${career.id}">
                ${selected ? "✓ Selected" : "Select Career →"}
            </button>
        `;

        results.appendChild(card);
    });

    document.querySelectorAll("[data-select]").forEach(button => {
        button.addEventListener("click", () => {
            selectCareer(button.dataset.select);
        });
    });
}

// SELECT CAREER

function selectCareer(id) {

    selectedCareer = id;
    completedTasks = [];

    saveData();

    renderRecommendations();
    renderDashboard();
    renderCareerSelect();
    renderSkillAnalysis();
    renderRoadmap();

    navigate("skills");
}

// FEATURE 2: SKILL GAP ANALYSIS

function renderCareerSelect() {

    const select = document.getElementById("skillCareerSelect");

    if (recommendations.length === 0) {
        select.innerHTML =
            '<option value="">Generate recommendations first</option>';
        return;
    }

    select.innerHTML = recommendations.map(career => `
        <option value="${career.id}"
            ${career.id === selectedCareer ? "selected" : ""}>
            ${career.name}
        </option>
    `).join("");
}

document.getElementById("skillCareerSelect")
.addEventListener("change", function() {

    selectedCareer = this.value;
    completedTasks = [];

    saveData();

    renderRecommendations();
    renderSkillAnalysis();
    renderDashboard();
    renderRoadmap();
});

function renderSkillAnalysis() {

    const container = document.getElementById("skillAnalysis");
    const career = getSelectedCareer();

    if (!career || !profile) {
        container.className = "empty";
        container.innerHTML = `
            <div class="empty-icon">◈</div>
            <h4>Your skill analysis will appear here</h4>
            <p>Complete your career recommendation first.</p>
        `;
        return;
    }

    const strongSkills = career.skills.filter(skill =>
        hasSkill(skill)
    );

    const missingSkills = career.skills.filter(skill =>
        !hasSkill(skill)
    );

    const percentage = Math.round(
        (strongSkills.length / career.skills.length) * 100
    );

    container.className = "";

    container.innerHTML = `
        <div class="analysis-grid">

            <div>
                <div class="match-box">
                    <div class="match-circle"
                        style="--percentage:${percentage * 3.6}deg">
                        <strong>${percentage}%</strong>
                    </div>
                    <p>Your current skill match for ${career.name}</p>
                </div>

                <h4 style="margin-top:20px">Required Skills</h4>

                ${career.skills.map(skill => {

                    const exists = hasSkill(skill);

                    return `
                        <div class="skill-item">
                            <div class="skill-label">
                                <span>${skill}</span>
                                <span>${exists ? "Strong" : "Missing"}</span>
                            </div>

                            <div class="progress-bar">
                                <div class="progress-fill"
                                    style="width:${exists ? 100 : 8}%;
                                    ${exists ? "" : "background:#e6a36b"}">
                                </div>
                            </div>
                        </div>
                    `;

                }).join("")}

            </div>

            <div>
                <h4>✓ Your Strong Skills</h4>

                <div style="margin:12px 0 25px">
                    ${strongSkills.length ?
                        strongSkills.map(skill =>
                            `<span class="gap-tag strong-tag">✓ ${skill}</span>`
                        ).join("") :
                        "<p>No matching skills yet. Start learning!</p>"
                    }
                </div>

                <h4>+ Skills to Improve</h4>

                <div style="margin-top:12px">
                    ${missingSkills.map(skill =>
                        `<span class="gap-tag">+ ${skill}</span>`
                    ).join("")}
                </div>

                <div class="priority">
                    <strong>Priority Areas</strong>
                    <p style="margin-top:7px">
                        Focus first on:
                        ${missingSkills.slice(0, 2).join(" and ") ||
                        "building practical projects"}.
                    </p>
                </div>

                <button class="primary-btn full" id="createRoadmap">
                    Generate Learning Roadmap →
                </button>
            </div>

        </div>
    `;

    document.getElementById("createRoadmap")
        .addEventListener("click", () => navigate("roadmap"));
}

// FEATURE 3: LEARNING ROADMAP

const weeklyTopics = [
    "Build the Foundation",
    "Learn the Core Tools",
    "Practice the Basics",
    "Develop Your Skills",
    "Build a Mini Project",
    "Complete and Improve"
];

function generateWeeks(career) {

    const missing = career.skills.filter(skill =>
        !hasSkill(skill)
    );

    const learningSkills = missing.length ?
        missing : career.skills;

    return weeklyTopics.map((topic, index) => {

        const firstSkill =
            learningSkills[(index * 2) % learningSkills.length];

        const secondSkill =
            learningSkills[(index * 2 + 1) % learningSkills.length];

        return {
            topic,

            description:
                `Focus on ${firstSkill} and ${secondSkill}.`,

            tasks: [
                `Learn the basic concepts of ${firstSkill}.`,
                `Complete a practical exercise using ${firstSkill}.`,
                index === 5 ?
                    "Review your learning and document your progress." :
                    `Practice ${secondSkill} using a beginner tutorial.`
            ],

            milestone:
                index === 5 ?
                "Complete and present your mini project." :
                `Understand the basics of ${firstSkill}.`
        };
    });
}

function renderRoadmap() {

    const career = getSelectedCareer();

    const container = document.getElementById("roadmapContent");

    if (!career || !profile) {

        document.getElementById("roadmapCareerLabel")
            .textContent = "Select a career to generate your roadmap.";

        document.getElementById("roadmapPercent")
            .textContent = "0%";

        container.innerHTML = `
            <div class="card empty">
                <div class="empty-icon">⌁</div>
                <h3>Your roadmap is waiting!</h3>
                <p>Generate career recommendations first.</p>
                <button class="primary-btn" data-go="recommend">
                    Explore Careers
                </button>
            </div>
        `;

        container.querySelector("[data-go]").addEventListener(
            "click", () => navigate("recommend")
        );

        return;
    }

    const weeks = generateWeeks(career);

    const totalTasks = 18;

    const completed = completedTasks.length;

    const percentage = Math.round(
        (completed / totalTasks) * 100
    );

    document.getElementById("roadmapCareerLabel")
        .textContent = career.name + " · 6 Week Learning Plan";

    document.getElementById("roadmapPercent")
        .textContent = percentage + "%";

    container.innerHTML = "";

    weeks.forEach((week, weekIndex) => {

        const weekCard = document.createElement("div");

        weekCard.className = "card week-card";

        weekCard.innerHTML = `
            <div class="week-number">WEEK 0${weekIndex + 1}</div>

            <h3>${week.topic}</h3>

            <p class="week-description">
                ${week.description}
            </p>

            ${week.tasks.map((task, taskIndex) => {

                const id = `${career.id}-${weekIndex}-${taskIndex}`;

                const checked = completedTasks.includes(id);

                return `
                    <label class="task ${checked ? "done" : ""}">
                        <input type="checkbox"
                            data-task="${id}"
                            ${checked ? "checked" : ""}>
                        <span>${task}</span>
                    </label>
                `;

            }).join("")}

            <div class="milestone">
                ✦ <strong>Milestone:</strong> ${week.milestone}
            </div>
        `;

        container.appendChild(weekCard);
    });

    const project = document.createElement("div");

    project.className = "project-box";

    project.innerHTML = `
        <h3>✧ Your Practical Mini Project</h3>
        <p>${career.project}</p>
        <p style="margin-top:10px">
            Apply the skills you learned throughout the six weeks.
            Build something simple and improve it gradually.
        </p>
    `;

    container.appendChild(project);

    // Save task completion

    container.querySelectorAll("[data-task]").forEach(checkbox => {

        checkbox.addEventListener("change", function() {

            const id = this.dataset.task;

            if (this.checked) {
                if (!completedTasks.includes(id)) {
                    completedTasks.push(id);
                }
            } else {
                completedTasks = completedTasks.filter(
                    task => task !== id
                );
            }

            saveData();

            renderRoadmap();
            renderDashboard();
        });
    });
}

// DASHBOARD

function renderDashboard() {

    const career = getSelectedCareer();

    const totalTasks = 18;

    const completed = completedTasks.length;

    const percentage = Math.round(
        (completed / totalTasks) * 100
    );

    document.getElementById("dashProgress")
        .textContent = percentage + "%";

    document.getElementById("dashTasks")
        .textContent = `${completed} of ${totalTasks} tasks completed`;

    if (!career) {

        document.getElementById("dashCareer")
            .textContent = "Not selected";

        document.getElementById("dashMatch")
            .textContent = "0%";

        return;
    }

    const result = recommendations.find(
        item => item.id === career.id
    );

    document.getElementById("dashCareer")
        .textContent = career.name;

    document.getElementById("dashMatch")
        .textContent = (result ? result.score : 0) + "%";

    document.getElementById("dashCareerCard").innerHTML = `
        <h3>${career.name}</h3>
        <p>${career.description}</p>
        <br>
        <button class="primary-btn" data-go="skills">
            View Skill Analysis →
        </button>
    `;

    document.getElementById("dashCareerCard")
        .querySelector("button")
        .addEventListener("click", () => navigate("skills"));

    document.getElementById("dashRoadmap").innerHTML = `
        <h4>${career.name}</h4>
        <br>
        <div class="progress-bar">
            <div class="progress-fill" style="width:${percentage}%"></div>
        </div>
        <br>
        <p>${completed} / ${totalTasks} tasks completed</p>
        <br>
        <button class="primary-btn" data-go="roadmap">
            Continue Learning →
        </button>
    `;

    document.getElementById("dashRoadmap")
        .querySelector("button")
        .addEventListener("click", () => navigate("roadmap"));
}

// INITIALIZE WEBSITE

function initialize() {

    if (profile) {

        document.getElementById("education").value =
            profile.education;

        document.getElementById("experience").value =
            profile.experience;

        document.getElementById("skillsInput").value =
            profile.skills.join(", ");

        document.querySelectorAll(".interest input")
            .forEach(input => {
                input.checked = profile.interests.includes(input.value);
            });

    }

    if (recommendations.length > 0) {
        renderRecommendations();
        renderCareerSelect();
        renderSkillAnalysis();
        renderRoadmap();
    }

    renderDashboard();
}

initialize();
