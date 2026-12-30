// ===================================
// STUDENT REGISTRATION CHATBOT
// ===================================

// ELEMENTS

const chatBody = document.getElementById("chatBody");
const registerBtn = document.getElementById("registerBtn");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const registrationSection = document.getElementById("registrationSection");

if (
  !chatBody ||
  !registerBtn ||
  !userInput ||
  !sendBtn ||
  !registrationSection
) {
  throw new Error(
    "Required HTML elements are missing. Check your element IDs.",
  );
}

// ===================================
// N8N WEBHOOK
// ===================================

const webhookURL = "YOUR_ACTUAL_N8N_PRODUCTION_URL";

// ===================================
// STUDENT DETAILS
// ===================================

let student = {
  name: "",
  email: "",
  mobile: "",
  qualification: "",
  course: "",
};

let currentStep = 0;
let editingField = null;
let registrationStarted = false;
let submitting = false;

// ===================================
// QUALIFICATION OPTIONS
// ===================================

const qualifications = [
  "B.Tech / B.E",
  "B.Sc",
  "BCA",
  "B.Com",
  "BA",
  "MCA",
  "M.Sc",
  "M.Tech",
  "MBA",
  "Other",
];

// ===================================
// COURSE OPTIONS
// ===================================

const courses = [
  "Java Full Stack Development",
  "Python Full Stack Development",
  "MERN Stack Development",
  "Frontend Development",
  "Backend Development",
  "Data Science",
  "Machine Learning",
  "Generative AI",
  "Data Analytics",
  "AWS & Cloud Computing",
  "DevOps",
  "Software Testing",
  "Automation Testing",
  "Cybersecurity",
  "UI/UX Design",
];

// ===================================
// QUESTIONS
// ===================================

const questions = [
  "Please enter your full name.",
  "Please enter your email address.",
  "Please enter your mobile number.",
  "What is your highest qualification?",
  "Which IT course are you interested in?",
];

// ===================================
// FIELD NAMES
// ===================================

const fieldNames = {
  name: "Name",
  email: "Email",
  mobile: "Mobile",
  qualification: "Qualification",
  course: "Course",
};

// ===================================
// START REGISTRATION
// ===================================

registerBtn.addEventListener("click", function () {
  if (registrationStarted) return;

  registrationStarted = true;

  addMessage("I want to register.", "user-message");

  addMessage(
    "Wonderful! Let's collect your details and start your journey with 10000 Coders.",
    "bot-message",
  );

  registrationSection.remove();

  userInput.disabled = false;
  sendBtn.disabled = false;

  askQuestion();
});

// ===================================
// ASK QUESTIONS
// ===================================

function askQuestion() {
  if (currentStep < 0 || currentStep >= questions.length) return;

  addMessage(questions[currentStep], "bot-message");

  if (currentStep === 3) {
    showOptions(qualifications, "qualification");
  } else if (currentStep === 4) {
    showOptions(courses, "course");
  }
}

// ===================================
// SHOW SUGGESTION BUTTONS
// ===================================

function showOptions(options, type) {
  const container = document.createElement("div");

  container.className = "options-container";

  options.forEach(function (option) {
    const button = document.createElement("button");

    button.className = "option-btn";
    button.textContent = option;
    button.type = "button";

    button.addEventListener("click", function () {
      if (submitting) return;

      container.remove();

      addMessage(option, "user-message");

      student[type] = option;

      currentStep++;

      if (currentStep < questions.length) {
        askQuestion();
      } else {
        showRegistrationSummary();
      }
    });

    container.appendChild(button);
  });

  chatBody.appendChild(container);

  scrollChat();
}

// ===================================
// SEND TEXT MESSAGE
// ===================================

function sendMessage() {
  const message = userInput.value.trim();

  if (!message || submitting || userInput.disabled) return;

  // EDIT EXISTING FIELD

  if (editingField) {
    if (!validateField(editingField, message)) return;

    addMessage(message, "user-message");

    student[editingField] = message;

    editingField = null;

    userInput.value = "";

    showRegistrationSummary();

    return;
  }

  if (!registrationStarted) return;

  // QUALIFICATION AND COURSE SELECTION

  if (currentStep === 3 || currentStep === 4) {
    addMessage("Please select one of the suggestions above.", "bot-message");

    return;
  }

  const fields = ["name", "email", "mobile"];

  const field = fields[currentStep];

  if (!field) return;

  if (!validateField(field, message)) return;

  addMessage(message, "user-message");

  student[field] = message;

  userInput.value = "";

  currentStep++;

  if (currentStep < questions.length) {
    askQuestion();
  } else {
    showRegistrationSummary();
  }
}

// ===================================
// FIELD VALIDATION
// ===================================

function validateField(field, value) {
  const cleanValue = String(value).trim();

  if (!cleanValue) {
    addMessage("This field cannot be empty. Please try again.", "bot-message");

    return false;
  }

  if (field === "name") {
    const namePattern = /^[\p{L}\p{M}][\p{L}\p{M}\s.'-]{2,}$/u;

    if (!namePattern.test(cleanValue)) {
      addMessage(
        "Please enter a valid full name (at least 3 characters).",
        "bot-message",
      );

      return false;
    }
  }

  if (field === "email") {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!emailPattern.test(cleanValue)) {
      addMessage("Please enter a valid email address.", "bot-message");

      return false;
    }
  }

  if (field === "mobile") {
    const normalizedMobile = cleanValue.replace(/[\s-]/g, "");

    const mobilePattern = /^(?:\+91|91)?[6-9]\d{9}$/;

    if (!mobilePattern.test(normalizedMobile)) {
      addMessage(
        "Please enter a valid 10-digit Indian mobile number.",
        "bot-message",
      );

      return false;
    }
  }

  return true;
}

// ===================================
// DISPLAY REGISTRATION SUMMARY
// ===================================

function showRegistrationSummary() {
  removeExistingSummary();

  addMessage(
    "Great! Please review your registration details before confirming.",
    "bot-message",
  );

  const summary = document.createElement("div");

  summary.className = "bot-message summary-message";

  summary.innerHTML = `
        <strong>Registration Summary</strong>
        <br><br>

        <strong>Name:</strong> ${escapeHTML(student.name)}
        <br>

        <strong>Email:</strong> ${escapeHTML(student.email)}
        <br>

        <strong>Mobile:</strong> ${escapeHTML(student.mobile)}
        <br>

        <strong>Qualification:</strong> ${escapeHTML(student.qualification)}
        <br>

        <strong>Course:</strong> ${escapeHTML(student.course)}
    `;

  chatBody.appendChild(summary);

  const actions = document.createElement("div");

  actions.className = "summary-actions";

  const editButton = document.createElement("button");

  editButton.className = "edit-btn";
  editButton.textContent = "✏ Edit Details";
  editButton.type = "button";

  editButton.addEventListener("click", showEditOptions);

  const confirmButton = document.createElement("button");

  confirmButton.className = "confirm-btn";
  confirmButton.textContent = "✓ Confirm Registration";
  confirmButton.type = "button";

  confirmButton.addEventListener("click", confirmRegistration);

  actions.appendChild(editButton);
  actions.appendChild(confirmButton);

  chatBody.appendChild(actions);

  userInput.value = "";
  userInput.disabled = true;
  sendBtn.disabled = true;

  scrollChat();
}

// ===================================
// REMOVE OLD SUMMARY
// ===================================

function removeExistingSummary() {
  const oldSummary = chatBody.querySelector(".summary-message");

  const oldActions = chatBody.querySelector(".summary-actions");

  if (oldSummary) oldSummary.remove();

  if (oldActions) oldActions.remove();
}

// ===================================
// SHOW EDIT OPTIONS
// ===================================

function showEditOptions() {
  if (submitting) return;

  const existingOptions = chatBody.querySelector(".edit-options-container");

  if (existingOptions) existingOptions.remove();

  const container = document.createElement("div");

  container.className = "options-container edit-options-container";

  addMessage("Which detail would you like to edit?", "bot-message");

  Object.keys(fieldNames).forEach(function (field) {
    const button = document.createElement("button");

    button.className = "option-btn";
    button.textContent = fieldNames[field];
    button.type = "button";

    button.addEventListener("click", function () {
      container.remove();

      editingField = field;

      addMessage("Edit " + fieldNames[field], "user-message");

      if (field === "qualification") {
        addMessage("Please select your updated qualification.", "bot-message");

        showEditChoiceOptions(qualifications, field);

        return;
      }

      if (field === "course") {
        addMessage("Please select your updated course.", "bot-message");

        showEditChoiceOptions(courses, field);

        return;
      }

      addMessage(
        "Please enter your updated " + fieldNames[field].toLowerCase() + ".",
        "bot-message",
      );

      userInput.disabled = false;

      sendBtn.disabled = false;

      userInput.value = student[field];

      userInput.focus();
    });

    container.appendChild(button);
  });

  chatBody.appendChild(container);

  scrollChat();
}

// ===================================
// EDIT QUALIFICATION / COURSE
// ===================================

function showEditChoiceOptions(options, field) {
  const container = document.createElement("div");

  container.className = "options-container";

  options.forEach(function (option) {
    const button = document.createElement("button");

    button.className = "option-btn";
    button.textContent = option;
    button.type = "button";

    button.addEventListener("click", function () {
      student[field] = option;

      editingField = null;

      container.remove();

      addMessage(option, "user-message");

      showRegistrationSummary();
    });

    container.appendChild(button);
  });

  chatBody.appendChild(container);

  scrollChat();
}

// ===================================
// CONFIRM REGISTRATION
// ===================================

function confirmRegistration() {
  if (submitting) return;

  const allFieldsPresent = Object.keys(student).every(function (field) {
    return String(student[field]).trim() !== "";
  });

  if (!allFieldsPresent) {
    addMessage(
      "Some registration details are missing. Please edit your details before confirming.",
      "bot-message",
    );

    return;
  }

  addMessage("I confirm my registration details.", "user-message");

  userInput.disabled = true;

  sendBtn.disabled = true;

  sendStudentData();
}

// ===================================
// SEND DATA TO N8N
// ===================================

async function sendStudentData() {
  if (submitting) return;

  submitting = true;

  addMessage(
    "Your registration is being processed. Please wait...",
    "bot-message",
  );

  try {
    const response = await fetch(webhookURL, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },

      body: JSON.stringify(student),
    });

    const responseText = await response.text();

    let data = {};

    if (responseText) {
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("Invalid JSON returned by n8n:", responseText);

        throw new Error(
          "The backend returned a response that was not valid JSON.",
        );
      }
    }

    if (Array.isArray(data)) {
      data = data[0] || {};
    }

    console.log("Backend Response:", data);

    if (response.ok && data.success === true) {
      addMessage(
        "🎉 Congratulations! Your registration was successful. Your details have been saved.",
        "bot-message",
      );

      userInput.disabled = true;

      sendBtn.disabled = true;

      const confirmButton = chatBody.querySelector(".confirm-btn");

      if (confirmButton) {
        confirmButton.disabled = true;
      }
    } else {
      const errors = Array.isArray(data.errors)
        ? data.errors.join(", ")
        : data.message ||
          data.error ||
          (response.ok
            ? "The backend did not confirm the registration. Check your n8n response."
            : "HTTP " + response.status + " " + response.statusText);

      addMessage("Registration failed: " + errors, "bot-message");

      userInput.disabled = true;

      sendBtn.disabled = true;

      const confirmButton = chatBody.querySelector(".confirm-btn");

      if (confirmButton) {
        confirmButton.disabled = false;

        confirmButton.textContent = "↻ Try Again";
      }
    }
  } catch (error) {
    console.error("Backend Error:", error);

    addMessage(
      "Unable to complete registration: " +
        error.message +
        " Please check your connection and try again.",
      "bot-message",
    );

    userInput.disabled = true;

    sendBtn.disabled = true;

    const confirmButton = chatBody.querySelector(".confirm-btn");

    if (confirmButton) {
      confirmButton.disabled = false;

      confirmButton.textContent = "↻ Try Again";
    }
  } finally {
    submitting = false;
  }
}

// ===================================
// ESCAPE HTML
// ===================================

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    const characters = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return characters[character];
  });
}

// ===================================
// ADD CHAT MESSAGE
// ===================================

function addMessage(message, className) {
  const div = document.createElement("div");

  div.className = className;

  div.textContent = message;

  chatBody.appendChild(div);

  scrollChat();

  return div;
}

// ===================================
// SCROLL CHAT
// ===================================

function scrollChat() {
  chatBody.scrollTop = chatBody.scrollHeight;
}

// ===================================
// SEND BUTTON
// ===================================

sendBtn.addEventListener("click", sendMessage);

// ===================================
// ENTER KEY
// ===================================

userInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault();

    sendMessage();
  }
});
