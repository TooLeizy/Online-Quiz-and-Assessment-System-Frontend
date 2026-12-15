# Kế hoạch Sprint phụ

Sprint này bổ sung thông tin cá nhân cho học sinh và giáo viên, ba mục danh sách cho Admin, và chức năng nhập học sinh vào lớp từ tệp Excel.

## SP-US01 Xem thông tin cá nhân

Là học sinh hoặc giáo viên, tôi muốn nhấn vào biểu tượng tài khoản của mình để xem thông tin cá nhân và mã định danh.

### Tiêu chí nghiệm thu

- Khi người dùng đã đăng nhập nhấn vào biểu tượng tài khoản, giao diện hiển thị họ tên, tên đăng nhập và vai trò của tài khoản hiện tại.
- Học sinh thấy **Mã học sinh**. Giáo viên thấy **Mã giáo viên**. Cả hai hiển thị giá trị `personCode` do hệ thống cấp.
- API xác định tài khoản từ thông tin đăng nhập và chỉ trả hồ sơ của người đang truy cập.

## SP-US02 Xem danh sách trên Admin Dashboard

Là Admin, tôi muốn có ba mục điều hướng riêng để xem các lớp học, giáo viên và học sinh hiện có.

### Tiêu chí nghiệm thu

- Thanh điều hướng của Admin có ba liên kết riêng **Lớp học**, **Giáo viên** và **Học sinh**. Mỗi liên kết mở một trang danh sách riêng.
- Trang **Lớp học** hiển thị tên lớp và giáo viên phụ trách. Trang **Giáo viên** hiển thị họ tên và mã giáo viên. Trang **Học sinh** hiển thị họ tên và mã học sinh.
- Mỗi trang hiển thị trạng thái rỗng khi chưa có dữ liệu. Chỉ Admin truy cập được các trang và API danh sách tương ứng.

## SP-US03 Nhập học sinh vào lớp từ Excel

Là giáo viên, tôi muốn tải lên tệp `.xlsx` chứa mã học sinh để thêm nhiều học sinh vào một lớp có sẵn mà tôi quản lý.

### Tiêu chí nghiệm thu

- Tại danh sách thành viên của lớp, giáo viên có thể chọn nhập từ Excel hoặc tiếp tục thêm từng học sinh bằng mã.
- Định dạng đề xuất dùng trang tính đầu tiên, với cột `studentCode` và một mã học sinh trên mỗi dòng. Hệ thống tra các mã trong danh sách tài khoản học sinh hiện có.
- Hệ thống thêm các mã hợp lệ chưa có trong lớp. Mã lặp trong tệp hoặc đã có trong lớp chỉ tạo tối đa một bản ghi thành viên.
- Sau khi xử lý, giao diện hiển thị số đã thêm, số bỏ qua và lỗi theo dòng, gồm mã trống hoặc mã không tìm thấy. Dòng lỗi không cản các dòng hợp lệ. Tệp sai định dạng hoặc thiếu cột bắt buộc bị từ chối trước khi cập nhật danh sách.
- Backend kiểm tra lớp thuộc quyền quản lý của giáo viên. Học sinh và giáo viên không quản lý lớp không thể nhập thành viên, kể cả khi gọi API trực tiếp.

## Thứ tự triển khai

1. Thêm API hồ sơ hiện tại và nối với biểu tượng tài khoản.
2. Thêm các API danh sách dành cho Admin, rồi nối với ba mục điều hướng riêng.
3. Thêm API tải tệp và xử lý nhập học sinh, rồi kiểm tra với tệp có cả mã hợp lệ, mã trùng và mã không tồn tại.
