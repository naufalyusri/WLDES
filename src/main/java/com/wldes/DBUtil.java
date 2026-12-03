package com.wldes;

import java.net.URI;
import java.net.URISyntaxException;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DBUtil {
    private static final String LOCAL_URL  = "jdbc:postgresql://localhost:5432/wldes";
    private static final String LOCAL_USER = "postgres";
    private static final String LOCAL_PASS = "wldes123";

    public static Connection getConnection() throws SQLException {
        try {
            Class.forName("org.postgresql.Driver");
        } catch (ClassNotFoundException e) {
            throw new SQLException("PostgreSQL JDBC Driver not found", e);
        }

        String dbUrlEnv = System.getenv("DATABASE_URL");
        if (dbUrlEnv != null && !dbUrlEnv.isEmpty()) {
            try {
                URI dbUri = new URI(dbUrlEnv);
                String[] userInfo = dbUri.getUserInfo().split(":", 2);
                String username = userInfo[0];
                String password = userInfo.length > 1 ? userInfo[1] : "";
                String jdbcUrl = "jdbc:postgresql://" + dbUri.getHost() + ":" + dbUri.getPort() + dbUri.getPath() + "?sslmode=require";
                return DriverManager.getConnection(jdbcUrl, username, password);
            } catch (URISyntaxException e) {
                throw new SQLException("Invalid Heroku DATABASE_URL format", e);
            }
        }

        // Local PostgreSQL fallback when running on Eclipse/Tomcat locally
        return DriverManager.getConnection(LOCAL_URL, LOCAL_USER, LOCAL_PASS);
    }
}