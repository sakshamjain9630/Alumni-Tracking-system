USE ats_db;

INSERT INTO Department (DeptName, HeadName) VALUES
  ('Computer Science', 'Dr. Ada Lovelace'),
  ('Electrical Engineering', 'Dr. Nikola Tesla'),
  ('Mechanical Engineering', 'Dr. James Watt')
ON DUPLICATE KEY UPDATE HeadName = VALUES(HeadName);

INSERT INTO Batch (DeptID, StartYear, EndYear)
SELECT d.DeptID, 2018, 2022 FROM Department d WHERE d.DeptName = 'Computer Science'
ON DUPLICATE KEY UPDATE StartYear = VALUES(StartYear), EndYear = VALUES(EndYear);


