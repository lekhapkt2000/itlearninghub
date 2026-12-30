-- IS210 Week 6: Sample project, event ticket booking.
-- Saved as UTF-8. Run with F5 as user datve in the PDB.

-- 01_schema.sql
CREATE TABLE khachhang (
  makh  NUMBER PRIMARY KEY,
  hoten VARCHAR2(50 CHAR) NOT NULL,
  email VARCHAR2(80) NOT NULL UNIQUE
);

CREATE TABLE sukien (
  mask   NUMBER PRIMARY KEY,
  ten    VARCHAR2(80 CHAR) NOT NULL,
  batdau DATE NOT NULL,
  giave  NUMBER NOT NULL CHECK (giave >= 0)
);

CREATE TABLE ghe (
  maghe     NUMBER PRIMARY KEY,
  mask      NUMBER NOT NULL REFERENCES sukien,
  sohieu    VARCHAR2(6) NOT NULL,
  trangthai VARCHAR2(5) DEFAULT 'TRONG' NOT NULL
            CHECK (trangthai IN ('TRONG', 'GIU', 'BAN')),
  makh_giu  NUMBER REFERENCES khachhang,
  giu_den   DATE,
  CONSTRAINT uq_ghe UNIQUE (mask, sohieu),
  CONSTRAINT ck_giu CHECK (trangthai <> 'GIU'
                           OR (makh_giu IS NOT NULL AND giu_den IS NOT NULL))
);

CREATE TABLE donhang (
  madh     NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  makh     NUMBER NOT NULL REFERENCES khachhang,
  ngaydat  DATE DEFAULT SYSDATE NOT NULL,
  tongtien NUMBER DEFAULT 0 NOT NULL
);

CREATE TABLE ctdh (
  madh  NUMBER NOT NULL REFERENCES donhang,
  maghe NUMBER NOT NULL REFERENCES ghe,
  gia   NUMBER NOT NULL,
  CONSTRAINT pk_ctdh PRIMARY KEY (madh, maghe),
  CONSTRAINT uq_ctdh_ghe UNIQUE (maghe)
);

-- 02_data.sql
INSERT INTO khachhang VALUES (1, 'Nguyễn An', 'an@example.com');
INSERT INTO khachhang VALUES (2, 'Trần Bình', 'binh@example.com');
INSERT INTO khachhang VALUES (3, 'Lê Chi', 'chi@example.com');
INSERT INTO sukien VALUES (1, 'Summer Music Night', SYSDATE + 30, 300000);
INSERT INTO ghe (maghe, mask, sohieu)
SELECT LEVEL, 1, CHR(64 + CEIL(LEVEL / 5)) || (MOD(LEVEL - 1, 5) + 1)
FROM dual CONNECT BY LEVEL <= 20;
COMMIT;

-- 03_package.sql
CREATE OR REPLACE PACKAGE pkg_ve AS
  -- Holds one or more seats for p_phut minutes. All of them or none.
  PROCEDURE giu_ghe (p_kh NUMBER, p_ds sys.odcinumberlist, p_phut NUMBER DEFAULT 5);
  -- Turns every seat a customer is holding for one event into an order.
  PROCEDURE thanh_toan (p_kh NUMBER, p_sk NUMBER, p_madh OUT NUMBER);
  -- Releases seats whose hold has expired. Returns the number of seats.
  FUNCTION don_het_han RETURN NUMBER;
  -- Seat map for the interface.
  FUNCTION so_do (p_sk NUMBER) RETURN SYS_REFCURSOR;
END pkg_ve;
/

CREATE OR REPLACE PACKAGE BODY pkg_ve AS

  PROCEDURE giu_ghe (p_kh NUMBER, p_ds sys.odcinumberlist, p_phut NUMBER DEFAULT 5) IS
    v_so PLS_INTEGER := 0;
  BEGIN
    SAVEPOINT bat_dau;
    -- Lock in seat ID order to avoid deadlock, wait at most 3 seconds
    FOR g IN (SELECT maghe, sohieu, trangthai, makh_giu, giu_den
              FROM ghe
              WHERE maghe IN (SELECT COLUMN_VALUE FROM TABLE(p_ds))
              ORDER BY maghe
              FOR UPDATE WAIT 3) LOOP
      IF g.trangthai = 'BAN'
         OR (g.trangthai = 'GIU' AND g.makh_giu <> p_kh AND g.giu_den >= SYSDATE) THEN
        RAISE_APPLICATION_ERROR(-20101, 'Seat ' || g.sohieu || ' is no longer free');
      END IF;
      UPDATE ghe
      SET trangthai = 'GIU', makh_giu = p_kh, giu_den = SYSDATE + p_phut / 1440
      WHERE maghe = g.maghe;
      v_so := v_so + 1;
    END LOOP;
    IF v_so = 0 OR v_so <> p_ds.COUNT THEN
      RAISE_APPLICATION_ERROR(-20102, 'The seat list is not valid');
    END IF;
  EXCEPTION
    WHEN OTHERS THEN
      ROLLBACK TO bat_dau;
      RAISE;
  END giu_ghe;

  PROCEDURE thanh_toan (p_kh NUMBER, p_sk NUMBER, p_madh OUT NUMBER) IS
    v_gia sukien.giave%TYPE;
    v_so  PLS_INTEGER := 0;
  BEGIN
    SAVEPOINT bat_dau;
    SELECT giave INTO v_gia FROM sukien WHERE mask = p_sk;
    INSERT INTO donhang (makh) VALUES (p_kh) RETURNING madh INTO p_madh;
    FOR g IN (SELECT maghe FROM ghe
              WHERE mask = p_sk AND trangthai = 'GIU'
                AND makh_giu = p_kh AND giu_den >= SYSDATE
              ORDER BY maghe
              FOR UPDATE WAIT 3) LOOP
      INSERT INTO ctdh VALUES (p_madh, g.maghe, v_gia);
      UPDATE ghe SET trangthai = 'BAN', giu_den = NULL WHERE maghe = g.maghe;
      v_so := v_so + 1;
    END LOOP;
    IF v_so = 0 THEN
      RAISE_APPLICATION_ERROR(-20103, 'No seats are on hold, or the hold has expired');
    END IF;
    UPDATE donhang SET tongtien = v_so * v_gia WHERE madh = p_madh;
  EXCEPTION
    WHEN OTHERS THEN
      ROLLBACK TO bat_dau;
      RAISE;
  END thanh_toan;

  FUNCTION don_het_han RETURN NUMBER IS
    v_so PLS_INTEGER := 0;
  BEGIN
    -- Skip seats someone is working on, nobody has to wait
    FOR g IN (SELECT maghe FROM ghe
              WHERE trangthai = 'GIU' AND giu_den < SYSDATE
              FOR UPDATE SKIP LOCKED) LOOP
      UPDATE ghe SET trangthai = 'TRONG', makh_giu = NULL, giu_den = NULL
      WHERE maghe = g.maghe;
      v_so := v_so + 1;
    END LOOP;
    RETURN v_so;
  END don_het_han;

  FUNCTION so_do (p_sk NUMBER) RETURN SYS_REFCURSOR IS
    rc SYS_REFCURSOR;
  BEGIN
    OPEN rc FOR
      SELECT maghe, sohieu, trangthai FROM ghe WHERE mask = p_sk ORDER BY maghe;
    RETURN rc;
  END so_do;

END pkg_ve;
/
SHOW ERRORS

-- 04_trigger.sql
CREATE OR REPLACE TRIGGER trg_ghe_da_ban
BEFORE UPDATE OF trangthai ON ghe
FOR EACH ROW
WHEN (OLD.trangthai = 'BAN' AND NEW.trangthai <> 'BAN')
DECLARE
  v_so PLS_INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_so FROM ctdh WHERE maghe = :OLD.maghe;
  IF v_so > 0 THEN
    RAISE_APPLICATION_ERROR(-20104, 'Seat ' || :OLD.sohieu || ' is already in an order');
  END IF;
END;
/
SHOW ERRORS
