-- IS210 Tuan 5: Du lieu thuc hanh giao tac va dieu khien dong thoi.
-- Chay bang F5 voi user giaotac. Can du lieu ban dau thi dong giao tac o moi phien roi chay lai file nay.
-- File chi xoa va tao lai 6 bang: project, accounts, account, product, dollparts, dolls.
BEGIN
  FOR t IN (SELECT table_name FROM user_tables
            WHERE table_name IN ('PROJECT', 'ACCOUNTS', 'ACCOUNT',
                                 'PRODUCT', 'DOLLPARTS', 'DOLLS')) LOOP
    EXECUTE IMMEDIATE 'DROP TABLE ' || t.table_name || ' PURGE';
  END LOOP;
END;
/

CREATE TABLE project (
  id    NUMBER PRIMARY KEY,
  pname VARCHAR2(50),
  cost  NUMBER
);
INSERT INTO project VALUES (1, 'jupiter', 2000);
INSERT INTO project VALUES (2, 'saturn', 1000);
INSERT INTO project VALUES (3, 'mercury', 15000);

CREATE TABLE accounts (
  accid      NUMBER PRIMARY KEY,
  owner_name VARCHAR2(30),
  balance    NUMBER CONSTRAINT ck_balance CHECK (balance >= 0)
);
INSERT INTO accounts VALUES (7715, 'Scott', 5000);
INSERT INTO accounts VALUES (7720, 'Tiger', 3000);
INSERT INTO accounts VALUES (7725, 'Mary', 4079);
INSERT INTO accounts VALUES (7730, 'David', 90);

CREATE TABLE account (
  acctname VARCHAR2(30) PRIMARY KEY,
  acctbal  NUMBER
);
INSERT INTO account VALUES ('John', 100);
INSERT INTO account VALUES ('David', 200);
INSERT INTO account VALUES ('Mary', 300);
INSERT INTO account VALUES ('Cathy', 100);

CREATE TABLE product (
  id       NUMBER PRIMARY KEY,
  quantity NUMBER,
  price    NUMBER
);
INSERT INTO product VALUES (1, 20, 90);

CREATE TABLE dollparts (
  name VARCHAR2(10) PRIMARY KEY,
  cnt  NUMBER CHECK (cnt >= 0)
);
INSERT INTO dollparts VALUES ('HEAD', 17);
INSERT INTO dollparts VALUES ('BODY', 17);
INSERT INTO dollparts VALUES ('ARM', 17);
INSERT INTO dollparts VALUES ('LEG', 17);

CREATE TABLE dolls (
  name VARCHAR2(20) PRIMARY KEY,
  cnt  NUMBER
);
INSERT INTO dolls VALUES ('Barbie', 0);
INSERT INTO dolls VALUES ('Ken', 0);

COMMIT;
