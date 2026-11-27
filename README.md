# Săn trứng vàng — Web

Bản 1.0.4 cập nhật biểu tượng web/PWA từ ảnh người dùng cung cấp, giữ nguyên hình và thêm viền tím cho icon vuông.

Chơi tại https://hif0ng.github.io/san-trung-vang-web/

Bản cảm ứng với phong cảnh rộng và thanh công cụ bên trái: https://hif0ng.github.io/san-trung-vang-web/native.html

Bản 1.0.3 nối/lặp đối xứng các lớp nền gốc để lấp hai vùng đen khi chơi ngang. Giữ nguyên vị trí trứng, nhân vật, vật cản, hướng hút, va chạm và luật chơi trong vùng 11:8. Phần cảnh mở rộng không có thêm trứng; chạm hai bên vẫn hút. Menu, cảnh mở đầu, chuyển màn, cửa hàng và sân chơi có nền tương ứng. Không kéo giãn/cắt hình game gốc.

Giữ luồng 20 màn, qua cửa hàng sau màn 1–19. Thanh trái: tạm dừng, âm thanh, hướng dẫn, chơi lại; chạm hai ngón dùng thuốc nổ đã mua. Chơi offline sau khi tải đủ tài nguyên. Xoay ngang điện thoại; trên iPhone mở bằng Safari → Chia sẻ → Thêm vào Màn hình chính. Safari quyết định chính sách toàn màn hình/khóa hướng. Web không tự cập nhật app IPA đã cài.

Đồng bộ từ commit `a7fc0634a8124da7795653ad9c2115ef1bfc186f` ngày 27/11/2026. Pages publish nhánh `main`, thư mục gốc. `game.swf` không đổi; `scenery.swf` giữ mọi tag gốc và chỉ thêm thông báo tên cảnh. Các SVG trong `scenery/` chỉ chứa nền gốc, không có vật thể tương tác.

Ruffle 0.8.0 dùng giấy phép MIT/Apache trong `vendor/package`. Game, hình ảnh và âm thanh gốc thuộc chủ sở hữu gốc; repository không chuyển quyền sở hữu các tài nguyên đó.