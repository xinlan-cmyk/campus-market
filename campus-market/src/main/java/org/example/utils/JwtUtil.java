package org.example.utils;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.util.Date;

public class JwtUtil {

    private static final SecretKey KEY =
            Keys.hmacShaKeyFor(
                    "campusmarket12345678901234567890"
                            .getBytes());

    private static final long EXPIRE =
            1000 * 60 * 60 * 24;

    public static String generateToken(Long userId){

        return Jwts.builder()
                .setSubject(String.valueOf(userId))
                .setIssuedAt(new Date())
                .setExpiration(
                        new Date(System.currentTimeMillis()+EXPIRE))
                .signWith(KEY)
                .compact();
    }

    public static Claims parseToken(String token){

        return Jwts.parserBuilder()
                .setSigningKey(KEY)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}