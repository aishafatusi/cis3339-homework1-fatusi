const express = require('express');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const { HttpError, assertObjectId, clean, escapeRegex } = require('./helpers');

const router = express.Router();

// GET /api/students?search=term  -> list students (optionally filtered by name or ID)
router.get('/', async (req, res) => {
  const search = clean(req.query.search);
  const filter = {};

  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { studentId: search }];
  }

  const students = await Student.find(filter).sort({ name: 1 });
  res.json(students);
});

// GET /api/students/:id
router.get('/:id', async (req, res) => {
  assertObjectId(req.params.id, 'student id');
  const student = await Student.findById(req.params.id);
  if (!student) throw new HttpError(404, 'Student not found');
  res.json(student);
});

// POST /api/students
router.post('/', async (req, res) => {
  const data = {
    name: clean(req.body?.name),
    studentId: clean(req.body?.studentId),
    phone: clean(req.body?.phone),
    zip: clean(req.body?.zip)
  };

  const missing = Object.entries(data)
    .filter(([, value]) => !value)
    .map(([key]) => key);
  if (missing.length) {
    throw new HttpError(400, `Missing required field(s): ${missing.join(', ')}`);
  }

  if (await Student.exists({ studentId: data.studentId })) {
    throw new HttpError(409, `A student with ID ${data.studentId} already exists`);
  }

  const student = await Student.create(data);
  res.status(201).json({ message: 'Student added successfully', student });
});

// DELETE /api/students/:id  -> also removes the student's enrollments
router.delete('/:id', async (req, res) => {
  assertObjectId(req.params.id, 'student id');

  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) throw new HttpError(404, 'Student not found or already deleted');

  const { deletedCount } = await Enrollment.deleteMany({ student: student._id });

  res.json({
    message: `Student ${student.name} deleted successfully`,
    student,
    enrollmentsRemoved: deletedCount
  });
});

module.exports = router;