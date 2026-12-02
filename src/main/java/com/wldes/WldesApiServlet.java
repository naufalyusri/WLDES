package com.wldes;

import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;
import java.io.*;
import java.sql.*;

//@WebServlet("/api")
public class WldesApiServlet extends HttpServlet {

    private String esc(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\r", "")
                .replace("\n", "\\n");
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.setContentType("application/json; charset=UTF-8");
        StringBuilder json = new StringBuilder("{");

        try (Connection con = DBUtil.getConnection()) {
            // 1. USERS
            json.append("\"users\":[");
            try (Statement st = con.createStatement();
                 ResultSet rs = st.executeQuery("SELECT STAFFID, FULLNAME, EMAIL, PASSWORD, PHONENUM, ROLE, ADDRESS, TO_CHAR(DATEJOINED,'YYYY-MM-DD') AS DJ, SUPERVISORID FROM \"WLDES\".\"USERS\"")) {
                boolean first = true;
                while (rs.next()) {
                    if (!first) json.append(",");
                    first = false;
                    int sup = rs.getInt("SUPERVISORID");
                    String supStr = rs.wasNull() ? "" : String.valueOf(sup);
                    json.append(String.format(
                        "{\"staffID\":\"%d\",\"fullName\":\"%s\",\"email\":\"%s\",\"password\":\"%s\",\"phoneNum\":\"%s\",\"role\":\"%s\",\"address\":{\"street\":\"%s\"},\"dateJoined\":\"%s\",\"supervisorID\":\"%s\"}",
                        rs.getInt("STAFFID"), esc(rs.getString("FULLNAME")), esc(rs.getString("EMAIL")),
                        esc(rs.getString("PASSWORD")), esc(rs.getString("PHONENUM")), esc(rs.getString("ROLE")),
                        esc(rs.getString("ADDRESS")), esc(rs.getString("DJ")), esc(supStr)
                    ));
                }
            }
            json.append("],");

            // 2. SPECIES + Subtypes
            json.append("\"species\":[");
            String spSql = "SELECT s.SPECIESID, s.COMMONNAME, s.SCIENTIFICNAME, s.SPECIESTYPE, r.ISVENOMOUS, m.DIETTYPE, a.CANFLY " +
                           "FROM \"WLDES\".\"SPECIES\" s " +
                           "LEFT JOIN \"WLDES\".\"REPTILE\" r ON s.SPECIESID = r.SPECIESID " +
                           "LEFT JOIN \"WLDES\".\"MAMMAL\" m ON s.SPECIESID = m.SPECIESID " +
                           "LEFT JOIN \"WLDES\".\"AVIAN\" a ON s.SPECIESID = a.SPECIESID";
            try (Statement st = con.createStatement(); ResultSet rs = st.executeQuery(spSql)) {
                boolean first = true;
                while (rs.next()) {
                    if (!first) json.append(",");
                    first = false;
                    json.append(String.format(
                        "{\"speciesID\":\"%d\",\"commonName\":\"%s\",\"scientificName\":\"%s\",\"speciesType\":\"%s\",\"isVenomous\":%b,\"dietType\":\"%s\",\"canFly\":%b}",
                        rs.getInt("SPECIESID"), esc(rs.getString("COMMONNAME")), esc(rs.getString("SCIENTIFICNAME")),
                        esc(rs.getString("SPECIESTYPE")), rs.getInt("ISVENOMOUS") == 1,
                        esc(rs.getString("DIETTYPE")), rs.getInt("CANFLY") == 1
                    ));
                }
            }
            json.append("],");

            // 3. DONATORS
            json.append("\"donators\":[");
            try (Statement st = con.createStatement();
                 ResultSet rs = st.executeQuery("SELECT DONATORID, DONATORNAME, DONATORPHONENO, DONATEREASON FROM \"WLDES\".\"DONATOR\"")) {
                boolean first = true;
                while (rs.next()) {
                    if (!first) json.append(",");
                    first = false;
                    json.append(String.format(
                        "{\"donatorID\":\"%d\",\"donatorName\":\"%s\",\"donatorPhoneNo\":\"%s\",\"donateReason\":\"%s\"}",
                        rs.getInt("DONATORID"), esc(rs.getString("DONATORNAME")),
                        esc(rs.getString("DONATORPHONENO")), esc(rs.getString("DONATEREASON"))
                    ));
                }
            }
            json.append("],");

            // 4. ANIMALDATA
            json.append("\"animals\":[");
            String anSql = "SELECT ANIMALID, SPECIESID, LOCALNAME, GENDER, TO_CHAR(DATEOFBIRTH,'YYYY-MM-DD') AS DOB, TIMEOFBIRTH, MICROCHIPNO, CHARACTERISTIC, INITIALBODYWEIGHT, INITIALBODYLENGTH, CAGE, DONATORID FROM \"WLDES\".\"ANIMALDATA\"";
            try (Statement st = con.createStatement(); ResultSet rs = st.executeQuery(anSql)) {
                boolean first = true;
                while (rs.next()) {
                    if (!first) json.append(",");
                    first = false;
                    json.append(String.format(
                        "{\"animalID\":\"%d\",\"speciesID\":\"%d\",\"localName\":\"%s\",\"gender\":\"%s\",\"dateOfBirth\":\"%s\",\"timeOfBirth\":\"%s\",\"microchipNo\":\"%s\",\"characteristic\":\"%s\",\"initialBodyWeight\":\"%s\",\"initialBodyLength\":\"%s\",\"cage\":\"%s\",\"donatorID\":\"%s\"}",
                        rs.getInt("ANIMALID"), rs.getInt("SPECIESID"), esc(rs.getString("LOCALNAME")),
                        esc(rs.getString("GENDER")), esc(rs.getString("DOB")), esc(rs.getString("TIMEOFBIRTH")),
                        esc(rs.getString("MICROCHIPNO")), esc(rs.getString("CHARACTERISTIC")),
                        esc(rs.getString("INITIALBODYWEIGHT")), esc(rs.getString("INITIALBODYLENGTH")),
                        esc(rs.getString("CAGE")), esc(rs.getString("DONATORID"))
                    ));
                }
            }
            json.append("],");

            // 5. ANIMALSTATUS
            json.append("\"statuses\":[");
            String stSql = "SELECT STATUSID, ANIMALID, STATUSREPORT, MARKINGNO, TO_CHAR(\"date\",'YYYY-MM-DD') AS RDATE, \"time\" AS RTIME, LOCATION, REPORTNOTES, WITNESS1, WITNESS2, REPORTEDBY, CHECKEDBY, APPROVEDBY FROM \"WLDES\".\"ANIMALSTATUS\"";
            try (Statement st = con.createStatement(); ResultSet rs = st.executeQuery(stSql)) {
                boolean first = true;
                while (rs.next()) {
                    if (!first) json.append(",");
                    first = false;
                    json.append(String.format(
                        "{\"statusID\":\"%d\",\"animalID\":\"%d\",\"statusReport\":\"%s\",\"markingNo\":\"%s\",\"date\":\"%s\",\"time\":\"%s\",\"location\":\"%s\",\"reportNotes\":\"%s\",\"witness1\":\"%s\",\"witness2\":\"%s\",\"reportedBy\":\"%s\",\"checkedBy\":\"%s\",\"approvedBy\":\"%s\"}",
                        rs.getInt("STATUSID"), rs.getInt("ANIMALID"), esc(rs.getString("STATUSREPORT")),
                        esc(rs.getString("MARKINGNO")), esc(rs.getString("RDATE")), esc(rs.getString("RTIME")),
                        esc(rs.getString("LOCATION")), esc(rs.getString("REPORTNOTES")),
                        esc(rs.getString("WITNESS1")), esc(rs.getString("WITNESS2")),
                        esc(rs.getString("REPORTEDBY")), esc(rs.getString("CHECKEDBY")), esc(rs.getString("APPROVEDBY"))
                    ));
                }
            }
            json.append("]}");
            resp.getWriter().write(json.toString());

        } catch (SQLException e) {
            resp.setStatus(500);
            resp.getWriter().write("{\"error\":\"" + esc(e.getMessage()) + "\"}");
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        req.setCharacterEncoding("UTF-8");
        resp.setContentType("application/json; charset=UTF-8");
        String action = req.getParameter("action");

        try (Connection con = DBUtil.getConnection()) {
            if ("animal-save".equals(action)) {
                String id = req.getParameter("animalID");
                if (id == null || id.isEmpty()) {
                    String sql = "INSERT INTO \"WLDES\".\"ANIMALDATA\" (ANIMALID, SPECIESID, LOCALNAME, GENDER, DATEOFBIRTH, TIMEOFBIRTH, MICROCHIPNO, CHARACTERISTIC, INITIALBODYWEIGHT, INITIALBODYLENGTH, CAGE, DONATORID) VALUES (\"WLDES\".\"SEQ_ANIMAL\".NEXTVAL, ?, ?, ?, TO_DATE(?, 'YYYY-MM-DD'), ?, ?, ?, ?, ?, ?, ?)";
                    try (PreparedStatement ps = con.prepareStatement(sql)) {
                        bindAnimal(ps, req);
                        ps.executeUpdate();
                    }
                } else {
                    String sql = "UPDATE \"WLDES\".\"ANIMALDATA\" SET SPECIESID=?, LOCALNAME=?, GENDER=?, DATEOFBIRTH=TO_DATE(?, 'YYYY-MM-DD'), TIMEOFBIRTH=?, MICROCHIPNO=?, CHARACTERISTIC=?, INITIALBODYWEIGHT=?, INITIALBODYLENGTH=?, CAGE=?, DONATORID=? WHERE ANIMALID=?";
                    try (PreparedStatement ps = con.prepareStatement(sql)) {
                        bindAnimal(ps, req);
                        ps.setInt(12, Integer.parseInt(id));
                        ps.executeUpdate();
                    }
                }
            } else if ("status-save".equals(action)) {
                String id = req.getParameter("statusID");
                if (id == null || id.isEmpty()) {
                    String sql = "INSERT INTO \"WLDES\".\"ANIMALSTATUS\" (STATUSID, ANIMALID, STATUSREPORT, MARKINGNO, \"date\", \"time\", LOCATION, REPORTNOTES, WITNESS1, WITNESS2, REPORTEDBY, CHECKEDBY, APPROVEDBY) VALUES (\"WLDES\".\"SEQ_STATUS\".NEXTVAL, ?, ?, ?, TO_DATE(?, 'YYYY-MM-DD'), ?, ?, ?, ?, ?, ?, ?, ?)";
                    try (PreparedStatement ps = con.prepareStatement(sql)) {
                        bindStatus(ps, req);
                        ps.executeUpdate();
                    }
                } else {
                    String sql = "UPDATE \"WLDES\".\"ANIMALSTATUS\" SET ANIMALID=?, STATUSREPORT=?, MARKINGNO=?, \"date\"=TO_DATE(?, 'YYYY-MM-DD'), \"time\"=?, LOCATION=?, REPORTNOTES=?, WITNESS1=?, WITNESS2=?, REPORTEDBY=?, CHECKEDBY=?, APPROVEDBY=? WHERE STATUSID=?";
                    try (PreparedStatement ps = con.prepareStatement(sql)) {
                        bindStatus(ps, req);
                        ps.setInt(13, Integer.parseInt(id));
                        ps.executeUpdate();
                    }
                }
            } else if ("status-del".equals(action)) {
                try (PreparedStatement ps = con.prepareStatement("DELETE FROM \"WLDES\".\"ANIMALSTATUS\" WHERE STATUSID=?")) {
                    ps.setInt(1, Integer.parseInt(req.getParameter("statusID")));
                    ps.executeUpdate();
                }
            } else if ("species-create".equals(action)) {
                con.setAutoCommit(false);
                int newId = 0;
                try (Statement st = con.createStatement();
                     ResultSet rs = st.executeQuery("SELECT \"WLDES\".\"SEQ_SPECIES\".NEXTVAL FROM DUAL")) {
                    if (rs.next()) newId = rs.getInt(1);
                }
                String type = req.getParameter("speciesType");
                try (PreparedStatement ps = con.prepareStatement("INSERT INTO \"WLDES\".\"SPECIES\" (SPECIESID, COMMONNAME, SCIENTIFICNAME, SPECIESTYPE) VALUES (?, ?, ?, ?)")) {
                    ps.setInt(1, newId);
                    ps.setString(2, req.getParameter("commonName"));
                    ps.setString(3, req.getParameter("scientificName"));
                    ps.setString(4, type);
                    ps.executeUpdate();
                }
                if ("Reptile".equals(type)) {
                    try (PreparedStatement ps = con.prepareStatement("INSERT INTO \"WLDES\".\"REPTILE\" (SPECIESID, ISVENOMOUS) VALUES (?, ?)")) {
                        ps.setInt(1, newId);
                        ps.setInt(2, "yes".equals(req.getParameter("isVenomous")) ? 1 : 0);
                        ps.executeUpdate();
                    }
                } else if ("Mammal".equals(type)) {
                    try (PreparedStatement ps = con.prepareStatement("INSERT INTO \"WLDES\".\"MAMMAL\" (SPECIESID, DIETTYPE) VALUES (?, ?)")) {
                        ps.setInt(1, newId);
                        ps.setString(2, req.getParameter("dietType"));
                        ps.executeUpdate();
                    }
                } else if ("Avian".equals(type)) {
                    try (PreparedStatement ps = con.prepareStatement("INSERT INTO \"WLDES\".\"AVIAN\" (SPECIESID, CANFLY) VALUES (?, ?)")) {
                        ps.setInt(1, newId);
                        ps.setInt(2, "yes".equals(req.getParameter("canFly")) ? 1 : 0);
                        ps.executeUpdate();
                    }
                }
                con.commit();
            } else if ("donator-save".equals(action)) {
                String id = req.getParameter("donatorID");
                if (id == null || id.isEmpty()) {
                    try (PreparedStatement ps = con.prepareStatement("INSERT INTO \"WLDES\".\"DONATOR\" (DONATORID, DONATORNAME, DONATORPHONENO, DONATEREASON) VALUES (\"WLDES\".\"SEQ_DONATOR\".NEXTVAL, ?, ?, ?)")) {
                        ps.setString(1, req.getParameter("donatorName"));
                        ps.setString(2, req.getParameter("donatorPhoneNo"));
                        ps.setString(3, req.getParameter("donateReason"));
                        ps.executeUpdate();
                    }
                } else {
                    try (PreparedStatement ps = con.prepareStatement("UPDATE \"WLDES\".\"DONATOR\" SET DONATORNAME=?, DONATORPHONENO=?, DONATEREASON=? WHERE DONATORID=?")) {
                        ps.setString(1, req.getParameter("donatorName"));
                        ps.setString(2, req.getParameter("donatorPhoneNo"));
                        ps.setString(3, req.getParameter("donateReason"));
                        ps.setInt(4, Integer.parseInt(id));
                        ps.executeUpdate();
                    }
                }
            } else if ("emp-create".equals(action)) {
                String sql = "INSERT INTO \"WLDES\".\"USERS\" (STAFFID, FULLNAME, EMAIL, PASSWORD, PHONENUM, ROLE, DATEJOINED, SUPERVISORID) VALUES (\"WLDES\".\"SEQ_USERS\".NEXTVAL, ?, ?, ?, ?, ?, SYSDATE, ?)";
                try (PreparedStatement ps = con.prepareStatement(sql)) {
                    ps.setString(1, req.getParameter("fullName"));
                    ps.setString(2, req.getParameter("email"));
                    ps.setString(3, req.getParameter("password"));
                    ps.setString(4, req.getParameter("phoneNum"));
                    ps.setString(5, req.getParameter("role"));
                    String sup = req.getParameter("supervisorID");
                    if (sup == null || sup.isEmpty()) ps.setNull(6, Types.NUMERIC);
                    else ps.setInt(6, Integer.parseInt(sup));
                    ps.executeUpdate();
                }
            } else if ("profile-update".equals(action)) {
                String sql = "UPDATE \"WLDES\".\"USERS\" SET FULLNAME=?, PHONENUM=?, EMAIL=?, PASSWORD=?, ADDRESS=? WHERE STAFFID=?";
                try (PreparedStatement ps = con.prepareStatement(sql)) {
                    ps.setString(1, req.getParameter("fullName"));
                    ps.setString(2, req.getParameter("phoneNum"));
                    ps.setString(3, req.getParameter("email"));
                    ps.setString(4, req.getParameter("password"));
                    ps.setString(5, req.getParameter("address"));
                    ps.setInt(6, Integer.parseInt(req.getParameter("staffID")));
                    ps.executeUpdate();
                }
            }
            resp.getWriter().write("{\"ok\":true}");
        } catch (Exception e) {
            resp.setStatus(500);
            resp.getWriter().write("{\"error\":\"" + esc(e.getMessage()) + "\"}");
        }
    }

    private void bindAnimal(PreparedStatement ps, HttpServletRequest req) throws SQLException {
        ps.setInt(1, Integer.parseInt(req.getParameter("speciesID")));
        ps.setString(2, req.getParameter("localName"));
        ps.setString(3, req.getParameter("gender"));
        String dob = req.getParameter("dateOfBirth");
        if (dob == null || dob.isEmpty()) ps.setNull(4, Types.VARCHAR); else ps.setString(4, dob);
        ps.setString(5, req.getParameter("timeOfBirth"));
        String mc = req.getParameter("microchipNo");
        if (mc == null || mc.isEmpty()) ps.setNull(6, Types.NUMERIC); else ps.setLong(6, Long.parseLong(mc));
        ps.setString(7, req.getParameter("characteristic"));
        String wt = req.getParameter("initialBodyWeight");
        if (wt == null || wt.isEmpty()) ps.setNull(8, Types.NUMERIC); else ps.setDouble(8, Double.parseDouble(wt));
        String ln = req.getParameter("initialBodyLength");
        if (ln == null || ln.isEmpty()) ps.setNull(9, Types.NUMERIC); else ps.setDouble(9, Double.parseDouble(ln));
        ps.setString(10, req.getParameter("cage"));
        String dn = req.getParameter("donatorID");
        if (dn == null || dn.isEmpty()) ps.setNull(11, Types.NUMERIC); else ps.setInt(11, Integer.parseInt(dn));
    }

    private void bindStatus(PreparedStatement ps, HttpServletRequest req) throws SQLException {
        ps.setInt(1, Integer.parseInt(req.getParameter("animalID")));
        ps.setString(2, req.getParameter("statusReport"));
        ps.setString(3, req.getParameter("markingNo"));
        ps.setString(4, req.getParameter("date"));
        ps.setString(5, req.getParameter("time"));
        ps.setString(6, req.getParameter("location"));
        ps.setString(7, req.getParameter("reportNotes"));
        ps.setString(8, req.getParameter("witness1"));
        ps.setString(9, req.getParameter("witness2"));
        ps.setString(10, req.getParameter("reportedBy"));
        ps.setString(11, req.getParameter("checkedBy"));
        ps.setString(12, req.getParameter("approvedBy"));
    }
}