const express = require('express');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError, assertObjectId, clean } = require('./helpers');

const router = express.Router();

// GET /api/enrollments?course=<courseObjectId>  -> roster for a course
router.get('/', async (req, res) => {
  const courseId = clean(req.query.course);
  if (!courseId) throw new HttpError(400, 'Query parameter "course" is required');
  assertObjectId(courseId, 'course id');

  const course = await Course.findById(courseId);
  if (!course) throw new HttpError(404, 'Course not found');

  const enrollments = await Enrollment.find({ course: course._id }).populate('student');

  const students = enrollments
    .filter((e) => e.student) // ignore any orphaned rows defensively
    .map((e) => ({ enrollmentId: e._id, ...e.student.toJSON() }))
    .sort((a, b) => a.name.localeCompare(b.name));

  res.json({ course, students });
});

// POST /api/enrollments  { student: <id>, course: <id> }
router.post('/', async (req, res) => {
  const studentId = clean(req.body?.student);
  const courseId = clean(req.body?.course);

  if (!studentId || !courseId) {
    throw new HttpError(400, 'Both a student and a course must be selected');
  }
  assertObjectId(studentId, 'student id');
  assertObjectId(courseId, 'course id');

  const [student, course] = await Promise.all([
    Student.findById(studentId),
    Course.findById(courseId)
  ]);
  if (!student) throw new HttpError(404, 'Selected student does not exist');
  if (!course) throw new HttpError(404, 'Selected course does not exist');

  if (await Enrollment.exists({ student: student._id, course: course._id })) {
    throw new HttpError(409, `${student.name} is already enrolled in ${course.courseId}`);
  }

  const enrollment = await Enrollment.create({ student: student._id, course: course._id });
  res.status(201).json({
    message: `${student.name} enrolled in ${course.courseId}`,
    enrollment
  });
});

// DELETE /api/enrollments/:id  -> drop a single enrollment
router.delete('/:id', async (req, res) => {
  assertObjectId(req.params.id, 'enrollment id');
  const enrollment = await Enrollment.findByIdAndDelete(req.params.id);
  if (!enrollment) throw new HttpError(404, 'Enrollment not found');
  res.json({ message: 'Enrollment removed', enrollment });
});

module.exports = router;