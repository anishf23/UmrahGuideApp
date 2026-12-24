package com.umrahguide

import android.content.ContentValues
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Path
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.Typeface
import android.graphics.pdf.PdfDocument
import android.media.ExifInterface
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableMap
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.InputStream
import java.io.OutputStream

class ReportPdfModule(private val reactCtx: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactCtx) {

  override fun getName(): String = MODULE_NAME

  private fun openUriStream(rawUri: String): InputStream? {
    return try {
      when {
        rawUri.startsWith("content://") ->
            reactCtx.contentResolver.openInputStream(Uri.parse(rawUri))
        rawUri.startsWith("file://") -> {
          val path = Uri.parse(rawUri).path ?: return null
          FileInputStream(File(path))
        }
        rawUri.startsWith("/") -> FileInputStream(File(rawUri))
        else -> null
      }
    } catch (_: Exception) {
      null
    }
  }

  private fun readExifRotation(rawUri: String): Int {
    return try {
      val orientation = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
        openUriStream(rawUri)?.use { stream ->
          ExifInterface(stream).getAttributeInt(
            ExifInterface.TAG_ORIENTATION,
            ExifInterface.ORIENTATION_NORMAL,
          )
        } ?: ExifInterface.ORIENTATION_NORMAL
      } else {
        val path = Uri.parse(rawUri).path ?: return 0
        ExifInterface(path).getAttributeInt(
          ExifInterface.TAG_ORIENTATION,
          ExifInterface.ORIENTATION_NORMAL,
        )
      }
      when (orientation) {
        ExifInterface.ORIENTATION_ROTATE_90 -> 90
        ExifInterface.ORIENTATION_ROTATE_180 -> 180
        ExifInterface.ORIENTATION_ROTATE_270 -> 270
        else -> 0
      }
    } catch (_: Exception) {
      0
    }
  }

  private fun loadSampledBitmap(rawUri: String, maxSize: Int = 640): Bitmap? {
    if (rawUri.isBlank()) return null
    return try {
      val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
      openUriStream(rawUri)?.use { stream ->
        BitmapFactory.decodeStream(stream, null, bounds)
      }
      if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return null

      var sample = 1
      while (bounds.outWidth / sample > maxSize * 2 ||
          bounds.outHeight / sample > maxSize * 2) {
        sample *= 2
      }

      val decodeOpts = BitmapFactory.Options().apply { inSampleSize = sample }
      val decoded = openUriStream(rawUri)?.use { stream ->
        BitmapFactory.decodeStream(stream, null, decodeOpts)
      } ?: return null

      val degrees = readExifRotation(rawUri)
      if (degrees == 0) {
        decoded
      } else {
        val matrix = Matrix().apply { postRotate(degrees.toFloat()) }
        val rotated = Bitmap.createBitmap(
          decoded,
          0,
          0,
          decoded.width,
          decoded.height,
          matrix,
          true,
        )
        if (rotated != decoded) decoded.recycle()
        rotated
      }
    } catch (_: Exception) {
      null
    }
  }

  private fun drawCenterCroppedBitmap(
    canvas: Canvas,
    bitmap: Bitmap,
    dest: RectF,
    cornerRadius: Float,
  ) {
    val srcWidth = bitmap.width.toFloat()
    val srcHeight = bitmap.height.toFloat()
    val destRatio = dest.width() / dest.height()
    val srcRatio = srcWidth / srcHeight

    val srcRect = if (srcRatio > destRatio) {
      val cropW = srcHeight * destRatio
      val left = (srcWidth - cropW) / 2f
      Rect(left.toInt(), 0, (left + cropW).toInt(), bitmap.height)
    } else {
      val cropH = srcWidth / destRatio
      val top = (srcHeight - cropH) / 2f
      Rect(0, top.toInt(), bitmap.width, (top + cropH).toInt())
    }

    canvas.save()
    val clipPath = Path().apply {
      addRoundRect(dest, cornerRadius, cornerRadius, Path.Direction.CW)
    }
    canvas.clipPath(clipPath)
    canvas.drawBitmap(bitmap, srcRect, dest, Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG))
    canvas.restore()
  }

  @ReactMethod
  fun generateAndOpenPdf(payload: ReadableMap, promise: Promise) {
    try {
      val title = payload.getString("title") ?: "Umrah complete"
      val hajiName = payload.getString("hajiName")?.trim() ?: ""
      val dateLabel = payload.getString("dateLabel") ?: ""
      val summaryLine = payload.getString("summaryLine") ?: ""
      val totalStepTime = payload.getString("totalStepTime") ?: "0m"
      val fileName = payload.getString("fileName") ?: "Umrah_Report.pdf"
      val rows = payload.getArray("rows")

      val pageWidth = 595 // A4 width in points
      val pageHeight = 842 // A4 height in points
      val margin = 40f
      val centerX = pageWidth / 2f

      val doc = PdfDocument()

      // ===== PAGE 1: SUMMARY & 9-STEP TIMING TABLE =====
      val page1Info = PdfDocument.PageInfo.Builder(pageWidth, pageHeight, 1).create()
      val page1 = doc.startPage(page1Info)
      val canvas = page1.canvas

      val bgPaint = Paint().apply { color = Color.parseColor("#F4FBF6") }
      canvas.drawRect(0f, 0f, pageWidth.toFloat(), pageHeight.toFloat(), bgPaint)

      val brandPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#065F46")
        textSize = 22f
        typeface = Typeface.create(Typeface.SERIF, Typeface.BOLD)
      }
      canvas.drawText("Umrah report", margin, 68f, brandPaint)

      val hasHaji = hajiName.isNotEmpty()
      val heroBottom = if (hasHaji) 244f else 225f
      val heroRect = RectF(margin, 90f, pageWidth - margin, heroBottom)
      val heroPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#044734")
      }
      canvas.drawRoundRect(heroRect, 18f, 18f, heroPaint)

      val goldPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#FDE87A")
      }
      canvas.drawCircle(centerX, 130f, 20f, goldPaint)

      val checkPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#044734")
        strokeWidth = 3f
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
      }
      canvas.drawLine(centerX - 8f, 130f, centerX - 2f, 136f, checkPaint)
      canvas.drawLine(centerX - 2f, 136f, centerX + 9f, 124f, checkPaint)

      val heroTitlePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.WHITE
        textSize = 20f
        textAlign = Paint.Align.CENTER
        typeface = Typeface.create(Typeface.SERIF, Typeface.BOLD)
      }
      canvas.drawText(title, centerX, 174f, heroTitlePaint)

      var nextY = 194f
      if (hasHaji) {
        val hajiPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
          color = Color.WHITE
          textSize = 13.5f
          textAlign = Paint.Align.CENTER
          typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
        }
        canvas.drawText("Haji: $hajiName", centerX, nextY, hajiPaint)
        nextY += 19f
      }

      val heroDatePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#A7D7C5")
        textSize = 12f
        textAlign = Paint.Align.CENTER
      }
      canvas.drawText(dateLabel, centerX, nextY, heroDatePaint)

      val heroMetaPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#FDE87A")
        textSize = 12.5f
        textAlign = Paint.Align.CENTER
        typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
      }
      canvas.drawText(summaryLine, centerX, nextY + 20f, heroMetaPaint)

      val rowCount = rows?.size() ?: 0
      val tableTop = heroBottom + 24f
      val headerHeight = 38f
      val rowHeight = 40f
      val footerHeight = 44f
      val tableBottom = tableTop + headerHeight + (rowCount * rowHeight) + footerHeight

      val cardPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.WHITE }
      val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#DCE8E2")
        style = Paint.Style.STROKE
        strokeWidth = 1f
      }
      val tableRect = RectF(margin, tableTop, pageWidth - margin, tableBottom)
      canvas.drawRoundRect(tableRect, 14f, 14f, cardPaint)
      canvas.drawRoundRect(tableRect, 14f, 14f, borderPaint)

      val colStepX = margin + 18f
      val colStartX = margin + 280f
      val colEndX = margin + 365f
      val colTimeRightX = pageWidth - margin - 18f

      val thPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#065F46")
        textSize = 12f
        typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
      }
      val thRightPaint = Paint(thPaint).apply { textAlign = Paint.Align.RIGHT }

      val thY = tableTop + 24f
      canvas.drawText("Step", colStepX, thY, thPaint)
      canvas.drawText("Start", colStartX, thY, thPaint)
      canvas.drawText("End", colEndX, thY, thPaint)
      canvas.drawText("Time", colTimeRightX, thY, thRightPaint)

      val linePaint = Paint().apply {
        color = Color.parseColor("#E6EFEA")
        strokeWidth = 1f
      }
      canvas.drawLine(
        margin + 14f,
        tableTop + headerHeight,
        pageWidth - margin - 14f,
        tableTop + headerHeight,
        linePaint,
      )

      val cellPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#0E241C")
        textSize = 12f
      }
      val cellMutedPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#4E635B")
        textSize = 12f
      }
      val cellDurPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#065F46")
        textSize = 12f
        textAlign = Paint.Align.RIGHT
        typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
      }

      val photoEntries = mutableListOf<Pair<String, String>>()

      if (rows != null) {
        for (i in 0 until rowCount) {
          val row = rows.getMap(i) ?: continue
          val stepLabel = row.getString("step") ?: ""
          val yBase = tableTop + headerHeight + (i * rowHeight)
          val textY = yBase + 25f
          canvas.drawText(stepLabel, colStepX, textY, cellPaint)
          canvas.drawText(row.getString("start") ?: "-", colStartX, textY, cellMutedPaint)
          canvas.drawText(row.getString("end") ?: "-", colEndX, textY, cellMutedPaint)
          canvas.drawText(row.getString("duration") ?: "-", colTimeRightX, textY, cellDurPaint)

          canvas.drawLine(
            margin + 14f,
            yBase + rowHeight,
            pageWidth - margin - 14f,
            yBase + rowHeight,
            linePaint,
          )

          val photoUri = row.getString("photoUri")
          if (!photoUri.isNullOrBlank()) {
            photoEntries.add(Pair(stepLabel, photoUri))
          }
        }
      }

      val footerY = tableBottom - 16f
      val totalPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#065F46")
        textSize = 13f
        typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
      }
      val totalRightPaint = Paint(totalPaint).apply { textAlign = Paint.Align.RIGHT }
      canvas.drawText("Total step time", colStepX, footerY, totalPaint)
      canvas.drawText(totalStepTime, colTimeRightX, footerY, totalRightPaint)

      val footNotePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#6B7E77")
        textSize = 10f
        textAlign = Paint.Align.CENTER
      }
      canvas.drawText(
        "Generated by Umrah Guide · May Allah accept your Umrah",
        centerX,
        pageHeight - 36f,
        footNotePaint,
      )
      doc.finishPage(page1)

      // ===== PAGE 2+: STEP PHOTOS GRID (if any uploaded images exist) =====
      if (photoEntries.isNotEmpty()) {
        val loadedPhotos = mutableListOf<Pair<String, Bitmap>>()
        for ((label, uri) in photoEntries) {
          val bmp = loadSampledBitmap(uri)
          if (bmp != null) {
            loadedPhotos.add(Pair(label, bmp))
          }
        }

        if (loadedPhotos.isNotEmpty()) {
          val cols = 2
          val colGap = 16f
          val rowGap = 20f
          val cardWidth = ((pageWidth - margin * 2) - colGap) / cols
          val imageHeight = 165f
          val captionHeight = 28f
          val cardTotalHeight = imageHeight + captionHeight
          val gridStartY = 96f
          val perPage = 6 // 2 cols x 3 rows per page

          val captionPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#0E241C")
            textSize = 11f
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
          }

          var idx = 0
          var pageNum = 2
          while (idx < loadedPhotos.size) {
            val photoPageInfo =
                PdfDocument.PageInfo.Builder(pageWidth, pageHeight, pageNum).create()
            val photoPage = doc.startPage(photoPageInfo)
            val pCanvas = photoPage.canvas
            pCanvas.drawRect(0f, 0f, pageWidth.toFloat(), pageHeight.toFloat(), bgPaint)
            pCanvas.drawText("Step photos", margin, 68f, brandPaint)

            val chunkEnd = minOf(idx + perPage, loadedPhotos.size)
            for (slot in 0 until (chunkEnd - idx)) {
              val (label, bmp) = loadedPhotos[idx + slot]
              val col = slot % cols
              val row = slot / cols
              val left = margin + col * (cardWidth + colGap)
              val top = gridStartY + row * (cardTotalHeight + rowGap)

              val cardRect = RectF(left, top, left + cardWidth, top + cardTotalHeight)
              pCanvas.drawRoundRect(cardRect, 12f, 12f, cardPaint)
              pCanvas.drawRoundRect(cardRect, 12f, 12f, borderPaint)

              val imgRect = RectF(left + 6f, top + 6f, left + cardWidth - 6f, top + imageHeight)
              drawCenterCroppedBitmap(pCanvas, bmp, imgRect, 8f)

              val clippedLabel =
                  if (label.length > 32) label.substring(0, 31) + "…" else label
              pCanvas.drawText(clippedLabel, left + 10f, top + imageHeight + 19f, captionPaint)
            }

            pCanvas.drawText(
              "Generated by Umrah Guide · Page $pageNum",
              centerX,
              pageHeight - 36f,
              footNotePaint,
            )
            doc.finishPage(photoPage)
            idx = chunkEnd
            pageNum++
          }

          loadedPhotos.forEach { it.second.recycle() }
        }
      }

      // Save PDF to Downloads (Android 10+ via MediaStore, fallback app files dir)
      val savedUri: Uri?
      val displayPath: String

      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        val values = ContentValues().apply {
          put(MediaStore.Downloads.DISPLAY_NAME, fileName)
          put(MediaStore.Downloads.MIME_TYPE, "application/pdf")
          put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
        }
        val resolver = reactCtx.contentResolver
        savedUri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
        val out: OutputStream? = savedUri?.let { resolver.openOutputStream(it) }
        out?.use { doc.writeTo(it) }
        displayPath = "Downloads/$fileName"
      } else {
        val dir = reactCtx.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS)
            ?: reactCtx.filesDir
        if (!dir.exists()) dir.mkdirs()
        val file = File(dir, fileName)
        FileOutputStream(file).use { doc.writeTo(it) }
        savedUri = Uri.fromFile(file)
        displayPath = file.absolutePath
      }

      doc.close()

      var opened = false
      if (savedUri != null) {
        try {
          val viewIntent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(savedUri, "application/pdf")
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
          }
          reactCtx.startActivity(viewIntent)
          opened = true
        } catch (_: Exception) {
          opened = false
        }
      }

      val result = Arguments.createMap().apply {
        putString("fileName", fileName)
        putString("path", displayPath)
        putString("uri", savedUri?.toString() ?: "")
        putBoolean("opened", opened)
      }
      promise.resolve(result)
    } catch (e: Exception) {
      promise.reject("PDF_CREATE_ERROR", e.message, e)
    }
  }

  companion object {
    const val MODULE_NAME = "ReportPdf"
  }
}
