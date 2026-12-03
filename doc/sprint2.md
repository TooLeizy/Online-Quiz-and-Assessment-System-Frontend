Sprint 2 thực hiện các US sau
US06 Set a time limit and submission deadline
As a teacher, I want to set a time limit and a submission deadline so that I can run the quiz according to the class schedule.

Acceptance Criteria

A teacher can enter a time limit for each attempt and a submission deadline for the quiz.

When the teacher reopens the saved quiz settings, both configured values are displayed.

When a student starts an attempt with a configured time limit, the quiz displays the remaining attempt time.

US08 Assign a quiz to a class or group
As a teacher, I want to assign a quiz to a selected class or group so that the intended students can take it.

Acceptance Criteria

    A teacher can select a class or group and publish a quiz to it.

    After publication, eligible students in the selected class or group can find the quiz in their assigned quizzes.

    Students outside the selected class or group cannot open that assignment, including by using its direct link.

US09 View assigned quizzes and deadlines
As a student, I want to see my assigned quizzes and their deadlines so that I know what I need to complete and when.

Acceptance Criteria

A signed-in student can see a list of quizzes assigned to them.

Each listed quiz shows its title and submission deadline.

A quiz assigned only to another class or group is absent from the student's list.

US10 Open an assigned quiz and answer online
As a student, I want to open an assigned quiz and enter my answers online so that I can complete it on the platform.

Acceptance Criteria

Opening an assigned quiz displays its questions in the order set by the teacher.

The student can select one option for a single-answer question, one or more options for a multiple-answer question, and either True or False for a true/false question.

The quiz displays the available options without revealing which options are correct.

US11 Review and change answers before submitting
As a student, I want to review and change my answers before submitting so that I can check my work.

Acceptance Criteria

Before submitting, a student can revisit a previously answered question and see their current selection.

The student can change a selection and the updated answer is included when the student submits the quiz.

After a page refresh or a temporary connection interruption, reopening the attempt restores the answers that were successfully saved.

US22 Create a class
As a teacher, I want to create a class so that I can assign quizzes to that class later.

Acceptance Criteria
- A signed-in teacher can create a class by entering a class name and selecting Create class.
- If the class name is blank or contains only spaces, the system displays “Class name is required” and does not create the class.
- After saving, the new class appears in the teacher’s class list and in the class selector when assigning a quiz.
- A student account cannot create a class, including through a direct URL or API request.

US23 Add a student to a class by Student ID
As a teacher, I want to add a student to my class using their Student ID so that I can assign quizzes to that student through the class roster.

Acceptance Criteria
- A signed-in teacher can open a class they manage, enter a Student ID, and select Add student.
- If the ID matches an existing student account, the system adds the student and displays their name and Student ID in the class roster.
- If the ID is blank or does not match an existing student account, the system displays a validation message and leaves the roster unchanged.
- If the student is already in the class, the system displays “This student is already in the class” and keeps a single roster entry.
- The system rejects requests from student accounts and from teachers who do not manage the selected class, including requests sent directly to the API.