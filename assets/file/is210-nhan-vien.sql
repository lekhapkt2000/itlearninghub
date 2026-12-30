-- IS210 Tuan 4: Bang nhan vien cho phan cursor va trigger.
-- File luu bang UTF-8. Chay bang F5 voi user qlsv da nap du lieu quan ly sinh vien.
CREATE TABLE employee (
  employee_id   NUMBER            CONSTRAINT pk_employee PRIMARY KEY,
  name          VARCHAR2(50 CHAR) NOT NULL,
  salary        NUMBER(10, 2),
  title         VARCHAR2(40 CHAR),
  created_date  DATE,
  modified_date DATE
);

CREATE TABLE employee_change (
  change_id    NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  employee_id  NUMBER,
  name         VARCHAR2(50 CHAR),
  salary       NUMBER(10, 2),
  title        VARCHAR2(40 CHAR),
  changed_by   VARCHAR2(128) DEFAULT USER,
  changed_date DATE          DEFAULT SYSDATE
);

INSERT INTO employee (employee_id, name, salary, title) VALUES (1, 'Trần Minh An', 1500, 'Trưởng phòng');
INSERT INTO employee (employee_id, name, salary, title) VALUES (2, 'Lê Thu Bình', 800, 'Nhân viên');
INSERT INTO employee (employee_id, name, salary, title) VALUES (3, 'Phạm Gia Cường', 900, 'Nhân viên');
INSERT INTO employee (employee_id, name, salary, title) VALUES (4, 'Võ Hoài Dung', 1200, 'Kế toán');
COMMIT;
