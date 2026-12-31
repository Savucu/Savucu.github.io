# Sinan Savucu

[Güç elektroniği ve gömülü sistemler portfolyosu](https://savucu.github.io/)

Bu sitede BLDC motor sürücüsü, SlaveECO röle ve kontrol kartı ile Pyro sensör tetikleme devresinin tasarım ve test süreçlerini anlatıyorum. Kart montajları ve osiloskop izleri temsili olarak çizilir.

## Proje depoları

| Proje | Depoda neler var? |
| --- | --- |
| [BLDC motor sürücüsü](https://github.com/Savucu/BLDC-ESC) | STM32 kontrol yazılımı, üç fazlı inverter şeması, prototip videosu ve bitirme sunumu |
| [KiCad ve Altium Designer ile PCB tasarımları](https://github.com/Savucu/PCB-Designs) | [SlaveECO kontrol kartının tasarım kararları](https://github.com/Savucu/PCB-Designs/tree/main/slave-eco), seviye sensörü ve diğer üç kartın şemaları ile PCB yerleşimleri |
| [Güç elektroniği simülasyonları](https://github.com/Savucu/Power-Electronic) | LTspice devreleri, IR2104 kapı sürme sinyalleri ve faz gerilimleri |
| [Pyro 4100 sensör devresi](https://github.com/Savucu/Pyro-4100-LTspice) | LM358 eşik ayarı, histerezis ve kısa darbe testleri |

## Yerel önizleme

Depo klasöründe `python3 -m http.server 8000` komutunu çalıştırıp [yerel önizlemeyi](http://localhost:8000) açabilirsiniz. Site HTML, CSS ve JavaScript ile çalışır. Derleme adımı gerekmez.

Yazı tiplerinin lisansları `assets` klasöründe bulunur.
