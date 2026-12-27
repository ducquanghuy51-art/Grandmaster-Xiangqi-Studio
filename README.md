# Grandmaster Xiangqi Studio

Cờ tướng trên web và Android, dùng React 19, TypeScript, Vite 8, Tailwind CSS 4 và Capacitor 8. Luật cờ nằm trong `src/engine/xiangqi.ts`. AI và bộ phân tích chạy trong Web Worker. Bàn cờ SVG, âm thanh Web Audio và font đi kèm ứng dụng. Android không yêu cầu quyền Internet.

## Chơi trên điện thoại và tablet

- Chọn đấu máy hoặc hai người cùng máy. Chạm quân rồi chạm vị trí hợp lệ. Chạm lại quân để bỏ chọn.
- Dùng Xoay, Loa, Dừng hoặc Tiếp tục ngay trên thanh công cụ. Chơi lại đặt lại vị trí xuất phát và đồng hồ. Trang chủ giữ ván hiện tại.
- Thiết lập cho phép đổi chế độ, thời gian, quân cờ và giao diện. Phân tích gồm gợi ý, khai cuộc và tàn cuộc. Biên bản cho phép xem lại và nhập hoặc xuất FEN/PGN. Ở màn hình dọc, chạm lại tab đang mở để trở về bàn cờ.
- Khi chuyển ứng dụng, ván đang chơi tạm dừng. Back đóng bảng hoặc hộp thoại đang mở trước, sau đó tạm dừng, về trang chủ và thu nhỏ ứng dụng.
- Chọn Tiếp tục ở trang chủ để khôi phục ván gần nhất. Ván mới thay thế bản lưu cũ. Thiết lập, lịch sử của ván và thống kê thắng, hòa, thua khi đấu máy nằm trên thiết bị. Gỡ ứng dụng hoặc xóa dữ liệu sẽ mất bản lưu. Xuất PGN trước nếu cần giữ biên bản.

## Phát triển trên cloud

Mở nhánh `feat/android-app` trên GitHub. Có thể chỉnh sửa trong Codespaces với Node.js 22.13 trở lên. Sau khi đẩy commit, mở **Actions → Android build**. Quy trình trong `.github/workflows/android-build.yml` kiểm tra TypeScript, chạy test, dựng web, đồng bộ Capacitor và dựng Android. Tải hai tệp trong mục **Artifacts** của lần chạy thành công.

- `xiangqi-debug-apk` chứa APK cài thử.
- `xiangqi-unsigned-aab` chứa Android App Bundle chưa ký phát hành.

Bản debug từ các môi trường khác nhau có thể dùng khóa khác nhau. Cài đè cần cùng khóa ký. Không gỡ ứng dụng để đổi bản khi chưa lưu biên bản cần giữ.

## Chạy web

Dùng Node.js 22.13 trở lên và npm. Từ thư mục gốc chạy

~~~sh
npm ci
npm run dev
~~~

Mở http://localhost:3000. Để kiểm tra và xem bản production chạy

~~~sh
npm run lint
npm test
npm run build
npm run preview
~~~

## Dựng Android

1. Cài Android Studio, JDK 21 và SDK Platform 36, Build-Tools 36.0.0, Platform-Tools qua SDK Manager. Đặt `JAVA_HOME` tới JDK 21 và `ANDROID_HOME` tới thư mục Android SDK.
2. Chạy `npm ci` rồi `npm run android:sync` từ thư mục gốc. Lặp lại lệnh đồng bộ sau mỗi lần sửa web.
3. Chạy `npx cap open android`, chờ Gradle đồng bộ, chọn thiết bị rồi bấm Run. Để ký bản phát hành, vào **Build → Generate Signed Bundle / APK**, chọn APK hoặc Android App Bundle và dùng khóa riêng. Giữ khóa và mật khẩu ngoài Git.
4. Nếu dùng dòng lệnh, chạy một trong hai nhóm lệnh dưới đây.

Windows PowerShell

~~~powershell
cd android
.\gradlew.bat assembleDebug bundleRelease
~~~

Linux và macOS

~~~sh
cd android
./gradlew assembleDebug bundleRelease
~~~

APK ở `android/app/build/outputs/apk/debug/app-debug.apk`. AAB chưa ký ở `android/app/build/outputs/bundle/release/app-release.aab`. Từ thư mục gốc, cài trên thiết bị đã cho phép gỡ lỗi bằng `adb install -r android/app/build/outputs/apk/debug/app-debug.apk`.

Ứng dụng dùng ID `com.ducquanghuy51.grandmasterxiangqistudio`, phiên bản 1.0.0 (1), Android API 24 trở lên. Dùng Android System WebView cập nhật để hỗ trợ các tính năng CSS và Web Worker của game.

## Giao diện ván đấu

Hai dòng ứng dụng Grandmaster Chess Studio và Grandmaster Xiangqi Studio dùng cùng cấu trúc giao diện ván đấu. Thanh trên có Xoay, Loa, Dừng/Tiếp tục, Chơi lại và Trang chủ. Bên cạnh bàn là ba bảng Thiết lập, Phân tích và Biên bản. Ở màn hình dọc hoặc chiều rộng nhỏ, bảng công cụ mở phía trên thanh tab và cuộn riêng.

Các tệp `src/components/StudioShell.tsx`, `src/studio-shell.css`, `src/components/StudioHistory.tsx` và `src/components/StudioHistory.css` giữ bố cục và thành phần chung. Các bộ chuyển đổi trong `MoveHistoryPanel.tsx` cung cấp ký hiệu nước đi và thao tác riêng cho từng loại cờ. Màu sắc lấy từ chủ đề của từng ứng dụng. Khi sửa thành phần chung, cập nhật cùng thay đổi ở cả hai repository.

Sau khi sửa giao diện, chạy `npm run lint`, `npm test` và `npm run android:sync`. Kiểm tra ba bảng, nút tạm dừng và thao tác xem lại nước đi ở cả hai hướng màn hình.

### Thành phần giao diện dùng chung

Thông tin người chơi, đồng hồ, nút Tiếp tục/Ván mới, nhóm chọn phong cách, chế độ, bên cầm quân, cấp độ và tóm tắt thành tích dùng chung `src/components/StudioUI.tsx` và `StudioUI.css`. `src/studioColors.ts` ánh xạ màu của từng trò. Các thành phần người chơi chuyển đổi quân cờ và thời gian theo luật riêng của trò chơi.

Hai repository giữ bản sao giống nhau của `StudioUI.tsx` và `StudioUI.css`. Khi sửa giao diện chung, cập nhật cả hai và chạy `npm run lint`, `npm test`, `npm run android:sync`.
