const habitCreate = async (req, res) => {
  try {
    const {name, goal, tag, reflection, streak, completed, lastUpdated} = req.body
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
