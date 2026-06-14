package org.example.controller;

import org.example.utils.Result;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.util.UUID;

@RestController
@RequestMapping("/upload")
public class UploadController {

    @PostMapping
    public Result upload(@RequestParam("file") MultipartFile file)
            throws Exception {

        String fileName = UUID.randomUUID()
                + file.getOriginalFilename();

        String path =
                "D:/upload/" + fileName;

        file.transferTo(new File(path));

        String url =
                "http://localhost:8080/upload/" + fileName;

        return Result.success(url);
    }
}