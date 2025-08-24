const Application = require('../models/Application');
const Project = require('../models/Project');
const User = require('../models/User');

exports.applyForProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ msg: 'Project not found' });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    let application = await Application.findOne({ user: req.user.id, project: req.params.projectId });
    if (application) return res.status(400).json({ msg: 'You have already applied for this project' });

    application = new Application({
      user: req.user.id,
      project: req.params.projectId,
      userName: user.name,
      projectTitle: project.title,
    });
    await application.save();
    res.json(application);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.getUserApplications = async (req, res) => {
  try {
    const applications = await Application.find({ user: req.user.id }).populate('project');
    res.json(applications);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find().populate('user', 'name email').populate('project', 'title');
    res.json(applications);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.updateApplicationStatus = async (req, res) => {
  const { status } = req.body;
  try {
    let application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ msg: 'Application not found' });

    application.status = status;
    await application.save();

    if (status === 'Approved') {
      const user = await User.findById(application.user);
      const project = await Project.findById(application.project);
      user.isApproved = true;
      user.assignment = {
        projectTitle: project.title,
        batch: `Fall ${new Date().getFullYear()} ${project.category}`,
        role: 'Team Member',
      };
      await user.save();
    }
    res.json(application);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};