package com.galaxe.lts.holidayservice.helper;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Iterator;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.xssf.usermodel.XSSFSheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.web.multipart.MultipartFile;

import com.galaxe.lts.holidayservice.domain.HolidayVO;

import java.io.ByteArrayInputStream;


import reactor.core.publisher.Flux;

public class Helper {

	  public static boolean checkExcelFormat(String filename) {
	        // Your implementation for checking the Excel file format
	        return filename.endsWith(".xlsx");
	    }
    
    
    public static Flux<HolidayVO> convertExcelToListOfProduct(byte[] excelBytes) {
        return Flux.create(emitter -> {
            try {
                XSSFWorkbook workbook = new XSSFWorkbook(new ByteArrayInputStream(excelBytes));
                XSSFSheet sheet = workbook.getSheet("data");

                int rowNumber = 0;
                for (Row row : sheet) {
                    if (rowNumber == 0) {
                        rowNumber++;
                        continue;
                    }

                    Iterator<Cell> cells = row.iterator();

                    int cid = 0;
                    HolidayVO holidayVO = new HolidayVO();

                    while (cells.hasNext()) {
                        Cell cell = cells.next();

                        switch (cid) {
                            case 0:
                                LocalDate holidayDate = Instant.ofEpochMilli(cell.getDateCellValue().getTime())
                                        .atZone(ZoneId.systemDefault())
                                        .toLocalDate();
                                holidayVO.setHolidayDate(holidayDate);
                                break;
                            case 1:
                                holidayVO.setHolidayDay(cell.getStringCellValue());
                                break;
                            case 2:
                                holidayVO.setHolidayName(cell.getStringCellValue());
                                break;
                            case 3:
                                holidayVO.setLocationNames(cell.getStringCellValue());
                                break;
                            case 4:
            
                            	if(cell.getStringCellValue().equals("No")) {
                            		System.out.println(cell.getStringCellValue());
                            		holidayVO.setOptional(false);
                            	}
                            	else {
                            		System.out.println("else"+cell.getStringCellValue());
                            		holidayVO.setOptional(true);

                            	}
                                break;
                            default:
                                break;
                        }
                        cid++;
                    }

                    emitter.next(holidayVO);
                }

                emitter.complete(); // Signal completion when all items have been emitted
            } catch (Exception e) {
                emitter.error(e); // Signal an error if an exception occurs
            }
        });
    }
}
