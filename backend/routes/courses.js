const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError, assertObjectId, clean } = require('./helpers');

const router = express.Router();

// GET /api/courses
router.get('/', async (req, res) => {
  const courses = await Course.find().sort({ courseId: 1 });
  res.json(courses);
});

// POST /api/courses
router.post('/', async (req, res) => {
  const data = {
    courseId: clean(req.body?.courseId).toUpperCase(),
    name: clean(req.body?.name)
  };

  const missing = Object.entries(data)
    .filter(([, value]) => !value)
    .map(([key]) => key);
  if (missing.length) {
    throw new HttpError(400, `Missing required field(s): ${missing.join(', ')}`);
  }

  if (await Course.exists({ courseId: data.courseId })) {
    throw new HttpError(409, `A course with ID ${data.courseId} already exists`);
  }

  const course = await Course.create(data);
  res.status(201).json({ message: 'Course added successfully', course });
});

// DELETE /api/courses/:id  -> also removes the course's enrollments
router.delete('/:id', async (req, res) => {
  assertObjectId(req.params.id, 'course id');

  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) throw new HttpError(404, 'Course not found or already deleted');

  const { deletedCount } = await Enrollment.deleteMany({ course: course._id });

  res.json({
    message: `Course ${course.courseId} deleted successfully`,
    course,
    enrollmentsRemoved: deletedCount
  });
});

module.exports = router;