export const DEPARTMENTS_TREE = {
  Engineering: {
    subDepartments: [
      "B.Tech - CSE",
      "B.Tech - EE",
      "B.Tech - Civil",
      "M.Tech - CSE",
      "M.Tech - EE",
      "M.Tech - Civil",
    ],
  },
  Pharmacy: {
    subDepartments: ["B.Pharm", "D.Pharm"],
  },
  Law: {
    subDepartments: ["LL.B.", "BA LL.B."],
  },
  Nursing: {
    subDepartments: ["ANM", "GNM", "B.Sc Nursing"],
  },
  Management: {
    subDepartments: ["BBA", "MBA", "Hotel Management"],
  },
  "Computer Applications": {
    subDepartments: ["BCA", "MCA"],
  },
};

export const MAIN_DEPARTMENTS = Object.keys(DEPARTMENTS_TREE);

export function getSubDepartments(mainDept) {
  return DEPARTMENTS_TREE[mainDept]?.subDepartments || ["General"];
}

function makeSlug(str) {
  return str
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "")
    .slice(0, 6);
}

// Har sub-department (branch) ke liye 2 subjects
const generatedSubjects = [];
MAIN_DEPARTMENTS.forEach((dept, dIdx) => {
  const subs = getSubDepartments(dept);
  subs.forEach((sub, sIdx) => {
    const prefix = makeSlug(sub);
    const code1 = `${prefix}${dIdx + 1}${sIdx + 1}1`;
    const code2 = `${prefix}${dIdx + 1}${sIdx + 1}2`;

    generatedSubjects.push(
      {
        code: code1,
        name: `${sub} Core Subject I`,
        department: dept,
        subDepartment: sub,
      },
      {
        code: code2,
        name: `${sub} Practical & Lab II`,
        department: dept,
        subDepartment: sub,
      }
    );
  });
});

export const initialSubjects = generatedSubjects;

const FIRST_NAMES = [
  "Aarav",
  "Simran",
  "Rohan",
  "Ananya",
  "Kabir",
  "Priya",
  "Arjun",
  "Meera",
  "Vansh",
  "Diya",
  "Karan",
  "Neha",
  "Harsh",
  "Ishita",
  "Dev",
];

const LAST_NAMES = [
  "Sharma",
  "Verma",
  "Kaur",
  "Gupta",
  "Gill",
  "Singh",
  "Malhotra",
  "Bansal",
  "Thakur",
  "Joshi",
  "Mehta",
  "Kapoor",
];

const TEACHER_TITLES = ["Prof.", "Dr.", "Asst. Prof."];

export const initialHods = MAIN_DEPARTMENTS.map((dept, idx) => {
  const firstSub = getSubDepartments(dept)[0];
  return {
    id: `HOD${101 + idx}`,
    name: `Dr. ${FIRST_NAMES[(idx * 2) % FIRST_NAMES.length]} ${
      LAST_NAMES[(idx * 3) % LAST_NAMES.length]
    }`,
    email: `hod.${makeSlug(dept).toLowerCase()}@college.edu`,
    department: dept,
    subDepartment: firstSub,
  };
});

// Har branch mein 5 teachers (90 total)
const generatedTeachers = [];
let teacherCounter = 1;

MAIN_DEPARTMENTS.forEach((dept, dIdx) => {
  const subs = getSubDepartments(dept);
  subs.forEach((sub, sIdx) => {
    const subSubjects = initialSubjects.filter(
      (item) => item.department === dept && item.subDepartment === sub
    );

    for (let t = 1; t <= 5; t++) {
      const fName =
        FIRST_NAMES[(dIdx * 3 + sIdx * 2 + t) % FIRST_NAMES.length];
      const lName =
        LAST_NAMES[(dIdx * 5 + sIdx + t * 2) % LAST_NAMES.length];
      const title = TEACHER_TITLES[(t + sIdx) % TEACHER_TITLES.length];
      const assignedSub =
        subSubjects[(t - 1) % subSubjects.length]?.code || "GEN101";

      generatedTeachers.push({
        id: `TCH${String(teacherCounter).padStart(3, "0")}`,
        name: `${title} ${fName} ${lName}`,
        email: `${fName.toLowerCase()}.${makeSlug(sub).toLowerCase()}${t}@college.edu`,
        department: dept,
        subDepartment: sub,
        assignedSubject: assignedSub,
      });

      teacherCounter++;
    }
  });
});

export const initialTeachers = generatedTeachers;

// Har branch mein 10 students (180 total)
const generatedStudents = [];
let studentCounter = 1;

MAIN_DEPARTMENTS.forEach((dept, dIdx) => {
  const subs = getSubDepartments(dept);
  subs.forEach((sub, sIdx) => {
    const subSubjects = initialSubjects.filter(
      (item) => item.department === dept && item.subDepartment === sub
    );
    const code1 = subSubjects[0]?.code || "SUB101";
    const code2 = subSubjects[1]?.code || "SUB102";

    for (let st = 1; st <= 10; st++) {
      const fName =
        FIRST_NAMES[(dIdx * 4 + sIdx * 3 + st) % FIRST_NAMES.length];
      const lName =
        LAST_NAMES[(dIdx * 2 + sIdx * 4 + st) % LAST_NAMES.length];
      const fatherLast =
        LAST_NAMES[(dIdx * 3 + sIdx + st) % LAST_NAMES.length];
      const motherFirst =
        FIRST_NAMES[(dIdx + sIdx * 2 + st) % FIRST_NAMES.length];

      const total1 = 30;
      const present1 = Math.min(30, Math.max(18, 20 + ((st * 2 + sIdx) % 10)));

      const total2 = 28;
      const present2 = Math.min(28, Math.max(17, 19 + ((st * 3 + dIdx) % 9)));

      const feeStatus =
        st % 5 === 0 ? "Pending" : st % 4 === 0 ? "Partial" : "Paid";

      const totalFee =
        dept === "Engineering"
          ? 55000
          : dept === "Pharmacy"
          ? 48000
          : dept === "Nursing"
          ? 42000
          : dept === "Law"
          ? 44000
          : 46000;

      const paidAmount =
        feeStatus === "Paid"
          ? totalFee
          : feeStatus === "Partial"
          ? Math.round(totalFee * 0.5)
          : 0;

      const feePayments =
        paidAmount > 0
          ? [
              {
                receiptId: `RCP-${1000 + studentCounter}`,
                amount: paidAmount,
                date: `2026-08-${String((st % 25) + 1).padStart(2, "0")}`,
                time: `${String(9 + (st % 7)).padStart(2, "0")}:${String(
                  (st * 11) % 60
                ).padStart(2, "0")} AM`,
                mode: st % 2 === 0 ? "UPI / Online" : "Bank Challan",
                status: feeStatus,
              },
            ]
          : [];

      generatedStudents.push({
        id: `STU${String(studentCounter).padStart(4, "0")}`,
        name: `${fName} ${lName}`,
        fatherName: `Sh. ${FIRST_NAMES[(dIdx + st) % FIRST_NAMES.length]} ${fatherLast}`,
        motherName: `Smt. ${motherFirst} ${lName}`,
        address: `H.No ${10 + st}, Sector ${((dIdx + sIdx) % 9) + 1}, Chandigarh`,
        department: dept,
        subDepartment: sub,
        sem:
          sub.startsWith("M.Tech") || sub === "MCA" || sub === "MBA"
            ? "3rd"
            : "7th",
        feeStatus,
        feeAmount: totalFee,
        paidAmount,
        feePayments,
        assignedSubjects: [code1, code2],
        attendanceBySubject: {
          [code1]: { present: present1, total: total1 },
          [code2]: { present: present2, total: total2 },
        },
      });

      studentCounter++;
    }
  });
});

export const initialStudents = generatedStudents;

export function calcAttendancePct(student) {
  const subs = Object.values(student.attendanceBySubject || {});
  const present = subs.reduce((acc, s) => acc + (s.present || 0), 0);
  const total = subs.reduce((acc, s) => acc + (s.total || 0), 0);
  if (total === 0) return 0;
  return Number(((present / total) * 100).toFixed(1));
}