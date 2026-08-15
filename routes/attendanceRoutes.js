const express = require("express");
const router = express.Router();

const Attendance = require("../models/Attendance");

// GET all attendance
router.get("/", async (req, res) => {
  try {
    const attendance = await Attendance.find()
      .populate("student", "name email course")
      .sort({ date: -1 });

    res.json(attendance);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// GET attendance for a particular student
router.get("/student/:studentId", async (req, res) => {
  try {
    const attendance = await Attendance.find({
      student: req.params.studentId,
    }).sort({ date: -1 });

    res.json(attendance);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// POST - Mark attendance
router.post("/", async (req, res) => {
  try {
    const { student, date, status } = req.body;

    if (!student || !date || !status) {
      return res.status(400).json({
        message: "Student, date and status are required",
      });
    }

    // Prevent duplicate attendance for same student/date
    const existingAttendance = await Attendance.findOne({
      student,
      date: {
        $gte: new Date(`${date}T00:00:00.000Z`),
        $lt: new Date(`${date}T23:59:59.999Z`),
      },
    });

    if (existingAttendance) {
      return res.status(400).json({
        message: "Attendance already marked for this student on this date",
      });
    }

    const attendance = new Attendance({
      student,
      date,
      status,
    });

    const savedAttendance = await attendance.save();

    res.status(201).json({
      message: "Attendance marked successfully",
      attendance: savedAttendance,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// PUT - Update attendance
router.put("/:id", async (req, res) => {
  try {
    const updatedAttendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedAttendance) {
      return res.status(404).json({
        message: "Attendance record not found",
      });
    }

    res.json({
      message: "Attendance updated successfully",
      attendance: updatedAttendance,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// DELETE - Delete attendance
router.delete("/:id", async (req, res) => {
  try {
    const deletedAttendance = await Attendance.findByIdAndDelete(
      req.params.id
    );

    if (!deletedAttendance) {
      return res.status(404).json({
        message: "Attendance record not found",
      });
    }

    res.json({
      message: "Attendance deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

module.exports = router;