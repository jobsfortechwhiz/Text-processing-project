<?php
echo 'Loaded INI: ' . php_ini_loaded_file() . '<br>';
echo 'Temp: ' . sys_get_temp_dir() . '<br>';
echo 'Upload temp: ' . ini_get('upload_tmp_dir') . '<br>';
echo 'System temp: ' . ini_get('sys_temp_dir') . '<br>';
echo 'Exists: ' . (is_dir(sys_get_temp_dir()) ? 'YES' : 'NO') . '<br>';
echo 'Writable: ' . (is_writable(sys_get_temp_dir()) ? 'YES' : 'NO') . '<br>';