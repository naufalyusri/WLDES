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
                 ResultSet rs = st.executeQuery("SELECT staffid, fullname, email, password, phonenum, role, address, TO_CHAR(datejoined,'YYYY-MM-DD') AS dj, supervisorid FROM users")) {
                boolean first = true;
                while (rs.next()) {
                    if (!first) json.append(",");
                    first = false;
                    int sup = rs.getInt("supervisorid");
                    String supStr = rs.wasNull() ? "" : String.valueOf(sup);
                    json.append(String.format(
                        "{\"staffID\":\"%d\",\"fullName\":\"%s\",\"email\":\"%s\",\"password\":\"%s\",\"phoneNum\":\"%s\",\"role\":\"%s\",\"address\":{\"street\":\"%s\"},\"dateJoined\":\"%s\",\"supervisorID\":\"%s\"}",
                        rs.getInt("staffid"), esc(rs.getString("fullname")), esc(rs.getString("email")),
                        esc(rs.getString("password")), esc(rs.getString("phonenum")), esc(rs.getString("role")),
                        esc(rs.getString("address")), esc(rs.getString("dj")), esc(supStr)
                    ));
                }
            }
            json.append("],");

            // 2. SPECIES + Subtypes
            json.append("\"species\":[");
            String spSql = "SELECT s.speciesid, s.commonname, s.scientificname, s.speciestype, r.isvenomous, m.diettype, a.canfly " +
                           "FROM species s " +
                           "LEFT JOIN reptile r ON s.speciesid = r.speciesid " +
                           "LEFT JOIN mammal m ON s.speciesid = m.speciesid " +
                           "LEFT JOIN avian a ON s.speciesid = a.speciesid";
            try (Statement st = con.createStatement(); ResultSet rs = st.executeQuery(spSql)) {
                boolean first = true;
                while (rs.next()) {
                    if (!first) json.append(",");
                    first = false;
                    json.append(String.format(
                        "{\"speciesID\":\"%d\",\"commonName\":\"%s\",\"scientificName\":\"%s\",\"speciesType\":\"%s\",\"isVenomous\":%b,\"dietType\":\"%s\",\"canFly\":%b}",
                        rs.getInt("speciesid"), esc(rs.getString("commonname")), esc(rs.getString("scientificname")),
                        esc(rs.getString("speciestype")), rs.getInt("isvenomous") == 1,
                        esc(rs.getString("diettype")), rs.getInt("canfly") == 1
                    ));
                }
            }
            json.append("],");

            // 3. DONATORS
            json.append("\"donators\":[");
            try (Statement st = con.createStatement();
                 ResultSet rs = st.executeQuery("SELECT donatorid, donatorname, donatorphoneno, donatereason FROM donator")) {
                boolean first = true;
                while (rs.next()) {
                    if (!first) json.append(",");
                    first = false;
                    json.append(String.format(
                        "{\"donatorID\":\"%d\",\"donatorName\":\"%s\",\"donatorPhoneNo\":\"%s\",\"donateReason\":\"%s\"}",
                        rs.getInt("donatorid"), esc(rs.getString("donatorname")),
                        esc(rs.getString("donatorphoneno")), esc(rs.getString("donatereason"))
                    ));
                }
            }
            json.append("],");

            // 4. ANIMALDATA
            json.append("\"animals\":[");
            String anSql = "SELECT animalid, speciesid, localname, gender, TO_CHAR(dateofbirth,'YYYY-MM-DD') AS dob, timeofbirth, microchipno, characteristic, initialbodyweight, initialbodylength, cage, donatorid FROM animaldata";
            try (Statement st = con.createStatement(); ResultSet rs = st.executeQuery(anSql)) {
                boolean first = true;
                while (rs.next()) {
                    if (!first) json.append(",");
                    first = false;
                    json.append(String.format(
                        "{\"animalID\":\"%d\",\"speciesID\":\"%d\",\"localName\":\"%s\",\"gender\":\"%s\",\"dateOfBirth\":\"%s\",\"timeOfBirth\":\"%s\",\"microchipNo\":\"%s\",\"characteristic\":\"%s\",\"initialBodyWeight\":\"%s\",\"initialBodyLength\":\"%s\",\"cage\":\"%s\",\"donatorID\":\"%s\"}",
                        rs.getInt("animalid"), rs.getInt("speciesid"), esc(rs.getString("localname")),
                        esc(rs.getString("gender")), esc(rs.getString("dob")), esc(rs.getString("timeofbirth")),
                        esc(rs.getString("microchipno")), esc(rs.getString("characteristic")),
                        esc(rs.getString("initialbodyweight")), esc(rs.getString("initialbodylength")),
                        esc(rs.getString("cage")), esc(rs.getString("donatorid"))
                    ));
                }
            }
            json.append("],");

            // 5. ANIMALSTATUS
            json.append("\"statuses\":[");
            String stSql = "SELECT statusid, animalid, statusreport, markingno, TO_CHAR(\"date\",'YYYY-MM-DD') AS rdate, \"time\" AS rtime, location, reportnotes, witness1, witness2, reportedby, checkedby, approvedby FROM animalstatus";
            try (Statement st = con.createStatement(); ResultSet rs = st.executeQuery(stSql)) {
                boolean first = true;
                while (rs.next()) {
                    if (!first) json.append(",");
                    first = false;
                    json.append(String.format(
                        "{\"statusID\":\"%d\",\"animalID\":\"%d\",\"statusReport\":\"%s\",\"markingNo\":\"%s\",\"date\":\"%s\",\"time\":\"%s\",\"location\":\"%s\",\"reportNotes\":\"%s\",\"witness1\":\"%s\",\"witness2\":\"%s\",\"reportedBy\":\"%s\",\"checkedBy\":\"%s\",\"approvedBy\":\"%s\"}",
                        rs.getInt("statusid"), rs.getInt("animalid"), esc(rs.getString("statusreport")),
                        esc(rs.getString("markingno")), esc(rs.getString("rdate")), esc(rs.getString("rtime")),
                        esc(rs.getString("location")), esc(rs.getString("reportnotes")),
                        esc(rs.getString("witness1")), esc(rs.getString("witness2")),
                        esc(rs.getString("reportedby")), esc(rs.getString("checkedby")), esc(rs.getString("approvedby"))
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
                    String sql = "INSERT INTO animaldata (animalid, speciesid, localname, gender, dateofbirth, timeofbirth, microchipno, characteristic, initialbodyweight, initialbodylength, cage, donatorid) VALUES (nextval('seq_animal'), ?, ?, ?, TO_DATE(NULLIF(?, ''), 'YYYY-MM-DD'), ?, ?, ?, ?, ?, ?, ?)";
                    try (PreparedStatement ps = con.prepareStatement(sql)) {
                        bindAnimal(ps, req);
                        ps.executeUpdate();
                    }
                } else {
                    String sql = "UPDATE animaldata SET speciesid=?, localname=?, gender=?, dateofbirth=TO_DATE(NULLIF(?, ''), 'YYYY-MM-DD'), timeofbirth=?, microchipno=?, characteristic=?, initialbodyweight=?, initialbodylength=?, cage=?, donatorid=? WHERE animalid=?";
                    try (PreparedStatement ps = con.prepareStatement(sql)) {
                        bindAnimal(ps, req);
                        ps.setInt(12, Integer.parseInt(id));
                        ps.executeUpdate();
                    }
                }
            } else if ("status-save".equals(action)) {
                String id = req.getParameter("statusID");
                if (id == null || id.isEmpty()) {
                    String sql = "INSERT INTO animalstatus (statusid, animalid, statusreport, markingno, \"date\", \"time\", location, reportnotes, witness1, witness2, reportedby, checkedby, approvedby) VALUES (nextval('seq_status'), ?, ?, ?, TO_DATE(NULLIF(?, ''), 'YYYY-MM-DD'), ?, ?, ?, ?, ?, ?, ?, ?)";
                    try (PreparedStatement ps = con.prepareStatement(sql)) {
                        bindStatus(ps, req);
                        ps.executeUpdate();
                    }
                } else {
                    String sql = "UPDATE animalstatus SET animalid=?, statusreport=?, markingno=?, \"date\"=TO_DATE(NULLIF(?, ''), 'YYYY-MM-DD'), \"time\"=?, location=?, reportnotes=?, witness1=?, witness2=?, reportedby=?, checkedby=?, approvedby=? WHERE statusid=?";
                    try (PreparedStatement ps = con.prepareStatement(sql)) {
                        bindStatus(ps, req);
                        ps.setInt(13, Integer.parseInt(id));
                        ps.executeUpdate();
                    }
                }
            } else if ("status-del".equals(action)) {
                try (PreparedStatement ps = con.prepareStatement("DELETE FROM animalstatus WHERE statusid=?")) {
                    ps.setInt(1, Integer.parseInt(req.getParameter("statusID")));
                    ps.executeUpdate();
                }
            } else if ("species-create".equals(action)) {
                con.setAutoCommit(false);
                int newId = 0;
                try (Statement st = con.createStatement();
                     ResultSet rs = st.executeQuery("SELECT nextval('seq_species')")) {
                    if (rs.next()) newId = rs.getInt(1);
                }
                String type = req.getParameter("speciesType");
                try (PreparedStatement ps = con.prepareStatement("INSERT INTO species (speciesid, commonname, scientificname, speciestype) VALUES (?, ?, ?, ?)")) {
                    ps.setInt(1, newId);
                    ps.setString(2, req.getParameter("commonName"));
                    ps.setString(3, req.getParameter("scientificName"));
                    ps.setString(4, type);
                    ps.executeUpdate();
                }
                if ("Reptile".equals(type)) {
                    try (PreparedStatement ps = con.prepareStatement("INSERT INTO reptile (speciesid, isvenomous) VALUES (?, ?)")) {
                        ps.setInt(1, newId);
                        ps.setInt(2, "yes".equals(req.getParameter("isVenomous")) ? 1 : 0);
                        ps.executeUpdate();
                    }
                } else if ("Mammal".equals(type)) {
                    try (PreparedStatement ps = con.prepareStatement("INSERT INTO mammal (speciesid, diettype) VALUES (?, ?)")) {
                        ps.setInt(1, newId);
                        ps.setString(2, req.getParameter("dietType"));
                        ps.executeUpdate();
                    }
                } else if ("Avian".equals(type)) {
                    try (PreparedStatement ps = con.prepareStatement("INSERT INTO avian (speciesid, canfly) VALUES (?, ?)")) {
                        ps.setInt(1, newId);
                        ps.setInt(2, "yes".equals(req.getParameter("canFly")) ? 1 : 0);
                        ps.executeUpdate();
                    }
                }
                con.commit();
            } else if ("donator-save".equals(action)) {
                String id = req.getParameter("donatorID");
                if (id == null || id.isEmpty()) {
                    try (PreparedStatement ps = con.prepareStatement("INSERT INTO donator (donatorid, donatorname, donatorphoneno, donatereason) VALUES (nextval('seq_donator'), ?, ?, ?)")) {
                        ps.setString(1, req.getParameter("donatorName"));
                        ps.setString(2, req.getParameter("donatorPhoneNo"));
                        ps.setString(3, req.getParameter("donateReason"));
                        ps.executeUpdate();
                    }
                } else {
                    try (PreparedStatement ps = con.prepareStatement("UPDATE donator SET donatorname=?, donatorphoneno=?, donatereason=? WHERE donatorid=?")) {
                        ps.setString(1, req.getParameter("donatorName"));
                        ps.setString(2, req.getParameter("donatorPhoneNo"));
                        ps.setString(3, req.getParameter("donateReason"));
                        ps.setInt(4, Integer.parseInt(id));
                        ps.executeUpdate();
                    }
                }
            } else if ("emp-create".equals(action)) {
                String sql = "INSERT INTO users (staffid, fullname, email, password, phonenum, role, datejoined, supervisorid) VALUES (nextval('seq_users'), ?, ?, ?, ?, ?, CURRENT_DATE, ?)";
                try (PreparedStatement ps = con.prepareStatement(sql)) {
                    ps.setString(1, req.getParameter("fullName"));
                    ps.setString(2, req.getParameter("email"));
                    ps.setString(3, req.getParameter("password"));
                    ps.setString(4, req.getParameter("phoneNum"));
                    ps.setString(5, req.getParameter("role"));
                    String sup = req.getParameter("supervisorID");
                    if (sup == null || sup.isEmpty()) ps.setNull(6, Types.INTEGER);
                    else ps.setInt(6, Integer.parseInt(sup));
                    ps.executeUpdate();
                }
            } else if ("profile-update".equals(action)) {
                String sql = "UPDATE users SET fullname=?, phonenum=?, email=?, password=?, address=? WHERE staffid=?";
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
        if (mc == null || mc.isEmpty()) ps.setNull(6, Types.BIGINT); else ps.setLong(6, Long.parseLong(mc));
        ps.setString(7, req.getParameter("characteristic"));
        String wt = req.getParameter("initialBodyWeight");
        if (wt == null || wt.isEmpty()) ps.setNull(8, Types.NUMERIC); else ps.setDouble(8, Double.parseDouble(wt));
        String ln = req.getParameter("initialBodyLength");
        if (ln == null || ln.isEmpty()) ps.setNull(9, Types.NUMERIC); else ps.setDouble(9, Double.parseDouble(ln));
        ps.setString(10, req.getParameter("cage"));
        String dn = req.getParameter("donatorID");
        if (dn == null || dn.isEmpty()) ps.setNull(11, Types.INTEGER); else ps.setInt(11, Integer.parseInt(dn));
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