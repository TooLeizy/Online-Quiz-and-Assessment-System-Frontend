US12 Receive quiz submission confirmation
As a student, I want to receive a confirmation after submitting a quiz so that I know my submission was recorded.

Acceptance Criteria

    A confirmation appears after the system successfully records the submission.

    If the student retries after the submission was recorded, the system shows the confirmation for the existing submission.

    Repeated or simultaneous requests for the same student and quiz assignment create exactly one submission record.

    US13 Automatically grade objective questions
    As a teacher, I want the system to grade objective questions against the answer key when a student submits a quiz so that I spend less time grading.

Acceptance Criteria

    The system automatically grades each recorded submission using the answer key preserved for the published assignment.

    For single-answer and true/false questions, the correct response earns the question's point value. An incorrect or unanswered response earns zero points.

    For a multiple-answer question, selecting exactly the correct options earns the question's point value. Missing a correct option, selecting an incorrect option, or leaving the question unanswered earns zero points.

    US14 Calculate and save total submission scores
    As a teacher, I want the system to calculate and save the total score for each submission based on the configured point values so that I can compile quiz results.

Acceptance Criteria

    The total score equals the sum of the points awarded to the questions in the submission.

    For a quiz with four one-point questions and three correct responses, the saved total is 3 out of 4.

    Reopening the graded submission retrieves the same saved total, and retrying an already recorded submission produces no additional score record.

    US16 View individual student scores
    As a teacher, I want to see each student's score on a quiz so that I can identify who may need extra support.

Acceptance Criteria

    The teacher who assigned the quiz can see each graded submission's student name and score as soon as grading is complete.

    The results show the number of students who submitted and the total number of students assigned.

    A student without a submission is distinguishable from a student who submitted and scored zero.

    US15 View my quiz score
    As a student, I want to view my quiz score so that I can see how I performed.

Acceptance Criteria

    Before the assigning teacher releases the scores, the student's score is hidden from that student.

    After the assigning teacher releases the scores, the signed-in student can view their own saved score.

    A student cannot view another student's score or the quiz answer key.